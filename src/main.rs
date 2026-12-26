#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    env, fs,
    io::{Cursor, Read},
    path::{Path, PathBuf},
    process::{Child, Command},
    time::Duration,
};
use tiny_http::{Header, Request, Response, Server};
include!(concat!(env!("OUT_DIR"), "/assets.rs"));
type Result<T> = std::result::Result<T, Box<dyn std::error::Error + Send + Sync>>;
fn secret() -> String {
    let mut b = [0; 24];
    getrandom::fill(&mut b).expect("system random");
    b.iter().map(|x| format!("{x:02x}")).collect()
}
fn id(v: &Value) -> Result<&str> {
    let s = v.as_str().unwrap_or("");
    if !(32..=48).contains(&s.len()) || !s.bytes().all(|c| c.is_ascii_hexdigit() || c == b'-') {
        return Err("Недопустимый ID".into());
    }
    Ok(s)
}
fn import(root: &Path, bytes: Vec<u8>) -> Result<Value> {
    let mut archive = zip::ZipArchive::new(Cursor::new(bytes))?;
    if archive.len() > 5000 {
        return Err("Слишком много файлов".into());
    }
    let key = secret();
    let dir = root.join("addons").join(&key);
    let mut left = 64 * 1024 * 1024u64;
    let base = archive
        .file_names()
        .find(|k| {
            *k == "manifest.json" || (k.ends_with("/manifest.json") && k.matches('/').count() == 1)
        })
        .ok_or("Нет manifest.json")?
        .trim_end_matches("manifest.json")
        .to_owned();
    for i in 0..archive.len() {
        let f = archive.by_index(i)?;
        if f.is_dir() || !f.name().starts_with(&base) {
            continue;
        }
        let rel = &f.name()[base.len()..];
        if rel.contains([':', '\\'])
            || rel
                .split('/')
                .any(|s| s.is_empty() || s.ends_with(['.', ' ']))
            || f.is_symlink()
            || f.enclosed_name().is_none()
        {
            return Err("Недопустимый путь ZIP".into());
        }
        let p = dir.join(rel);
        fs::create_dir_all(p.parent().unwrap())?;
        let n = std::io::copy(&mut f.take(left + 1), &mut fs::File::create_new(p)?)?;
        left = left.checked_sub(n).ok_or("Архив превышает 64 МБ")?;
    }
    let m: Value = serde_json::from_slice(&fs::read(dir.join("manifest.json"))?)?;
    if m["manifest_version"] != 3 {
        return Err("Нужен Manifest V3".into());
    }
    Ok(json!({"id":key,"name":m["name"].as_str().ok_or("Нет имени")?}))
}
struct Profile {
    child: Child,
    token: String,
    info: Value,
    queue: Vec<Value>,
}
struct App {
    root: PathBuf,
    exe: PathBuf,
    host: String,
    token: String,
    active: HashMap<String, Profile>,
}
impl App {
    fn launch(&mut self, v: Value) -> Result<Value> {
        let key = id(&v["id"])?;
        let route = v["route"].as_str().unwrap_or("home");
        let url = match route {
            "site" => v["site"]
                .as_str()
                .filter(|s| s.starts_with("https://") && !s.contains(char::is_whitespace))
                .ok_or("Нужна HTTPS-ссылка")?,
            "usage" => "https://chatgpt.com/codex/settings/usage",
            "passwords" => "chrome://password-manager/settings",
            "keys" => "chrome://extensions/shortcuts",
            "search" => "chrome://settings/search",
            "appearance" => "chrome://settings/appearance",
            "privacy" => "chrome://settings/privacy",
            "downloads" => "chrome://settings/downloads",
            "startup" => "chrome://settings/onStartup",
            "extensions" => "chrome://extensions/",
            "settings" => "chrome://settings/",
            "performance" => "chrome://settings/performance",
            _ => match v["start"].as_str() {
                Some("new") => "chrome://newtab/",
                Some("search") => v["startUrl"]
                    .as_str()
                    .filter(|x| x.starts_with("https://") && !x.contains(char::is_whitespace))
                    .unwrap_or("https://duckduckgo.com/"),
                _ => "https://chatgpt.com/",
            },
        };
        if let Some(p) = self.active.get_mut(key) {
            if p.info["tabs"].is_null() {
                if p.info["protection"] != "basic" && p.queue.len() < 16 {
                    p.queue
                        .push(json!({"route":route,"url":url,"tab":v["tab"]}));
                    return Ok(json!(true));
                }
                if route == "check" {
                    return Err("Проверка требует расширения Luna".into());
                }
                let mut cmd = start(
                    &self.exe,
                    &self.root.join("profiles").join(key).join("data"),
                );
                cmd.arg(url).spawn()?;
                return Ok(json!(true));
            }
            p.queue
                .push(json!({"route":route,"url":url,"tab":v["tab"]}));
            return Ok(json!(true));
        }
        let path = self.root.join("profiles").join(key);
        let ext = path.join("Luna");
        fs::create_dir_all(&ext)?;
        let token = secret();
        let config = json!({"engine":v["engine"],"host":self.host,"token":token,"poll":v["poll"]==true,"privacy":v["privacy"]==true,"sleep":v["sleep"].as_u64().unwrap_or(30),"except":v["except"],"name":v["name"]});
        fs::write(ext.join("config.js"), format!("const config={config};"))?;
        for (name, data) in [
            ("manifest.json", include_str!("../extension/manifest.json")),
            ("worker.js", include_str!("../extension/worker.js")),
            ("usage.js", include_str!("../extension/usage.js")),
            ("popup.html", include_str!("../extension/popup.html")),
            ("newtab.html", include_str!("../extension/newtab.html")),
            ("newtab.js", include_str!("../extension/newtab.js")),
            ("popup.js", include_str!("../extension/popup.js")),
        ] {
            fs::write(ext.join(name), data)?
        }
        for file in [
            "engines.js",
            "lucide.min.js",
            "style.css",
            "prefs.css",
            "dusk.webp",
            "manrope-latin-500-normal.woff2",
            "manrope-latin-700-normal.woff2",
            "manrope-cyrillic-500-normal.woff2",
            "manrope-cyrillic-700-normal.woff2",
        ] {
            fs::write(ext.join(file), asset(file).ok_or("Missing tab asset")?)?;
        }
        let mut modules = vec![ext];
        let mut links = vec![];
        if let Some(list) = v["ext"].as_array() {
            for e in list {
                if let Some(link) = e["url"]
                    .as_str()
                    .filter(|s| s.starts_with("https://chromewebstore.google.com/detail/"))
                {
                    links.push(link)
                } else {
                    modules.push(self.root.join("addons").join(id(&e["id"])?))
                }
            }
        }
        let size = match v["device"].as_u64() {
            Some(0) => "1440,900",
            Some(1) => "1366,768",
            Some(2) => "430,932",
            _ => "1180,800",
        };
        let data = path.join("data");
        if !data.exists() {
            fs::create_dir_all(data.join("Default"))?;
            fs::write(data.join("Default/Preferences"),json!({"credentials_enable_service":true,"profile":{"name":v["name"],"password_manager_enabled":true},"browser":{"check_default_browser":false},"translate":{"enabled":false},"sync":{"requested":false}}).to_string())?;
        }
        let paths = modules
            .iter()
            .map(|p| p.to_string_lossy())
            .collect::<Vec<_>>();
        if paths.iter().any(|s| s.contains(',')) {
            return Err("Путь к расширениям содержит запятую".into());
        }
        let mut cmd = start(&self.exe, &data);
        let basic = v["basic"] == true;
        if basic {
            cmd.arg("--disable-extensions");
        } else {
            cmd.arg(format!("--load-extension={}", paths.join(",")));
        }
        let internal = url.starts_with("chrome://") && url != "chrome://newtab/" && !basic;
        let child = cmd
            .arg(format!("--window-size={size}"))
            .args(links)
            .arg(if internal { "about:blank" } else { url })
            .spawn()?;
        self.active.insert(
            key.into(),
            Profile {
                child,
                token,
                info: json!({"open":true,"protection":if basic{"basic"}else{"pending"}}),
                queue: if internal {
                    vec![json!({"url":url,"route":route,"replace":true})]
                } else {
                    vec![]
                },
            },
        );
        Ok(json!(true))
    }
    fn handle(&mut self, r: &mut Request) -> Result<Value> {
        let token = r
            .headers()
            .iter()
            .find(|h| h.field.equiv("X-Luna"))
            .map(|h| h.value.to_string())
            .unwrap_or_default();
        let endpoint = r.url().to_owned();
        if token != self.token
            && !(endpoint == "/event" && self.active.values().any(|p| p.token == token))
        {
            return Err("Forbidden".into());
        }
        let mut buf = vec![];
        r.as_reader().take(33554433).read_to_end(&mut buf)?;
        if buf.len() > 33554432 {
            return Err("Максимум 32 МБ".into());
        }
        if endpoint == "/zip" {
            return import(&self.root, buf);
        }
        let v: Value = serde_json::from_slice(&buf)?;
        let state = self.root.join("settings.json");
        match endpoint.as_str() {
            "/event" => {
                let p = self
                    .active
                    .values_mut()
                    .find(|p| p.token == token)
                    .ok_or("Inactive")?;
                if v["tabs"].is_array() {
                    p.info["tabs"] = v["tabs"].clone()
                }
                for k in ["quota", "message", "blocked", "protection", "asleep"] {
                    if v.get(k).is_some() {
                        p.info[k] = v[k].clone()
                    }
                }
                Ok(json!(std::mem::take(&mut p.queue)))
            }
            "/state" => {
                if state.exists() {
                    Ok(serde_json::from_slice(&fs::read(state)?)?)
                } else {
                    Ok(Value::Null)
                }
            }
            "/save" => {
                let tmp = self.root.join("settings.tmp");
                fs::write(&tmp, buf)?;
                fs::rename(tmp, state)?;
                Ok(json!(true))
            }
            "/status" => Ok(Value::Object(
                self.active
                    .iter()
                    .map(|(k, p)| (k.clone(), p.info.clone()))
                    .collect(),
            )),
            "/open" => self.launch(v),
            "/clear" => {
                let k = id(&v)?;
                if self.active.contains_key(k) {
                    return Err("Профиль занят".into());
                }
                let dir = self.root.join("profiles").join(k);
                if dir.exists() {
                    fs::remove_dir_all(dir)?
                }
                Ok(json!(true))
            }
            _ => Err("Unknown request".into()),
        }
    }
}
fn start(exe: &Path, data: &Path) -> Command {
    let mut c = Command::new(exe);
    c.arg(format!("--user-data-dir={}", data.display())).args([
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-sync",
        "--force-dark-mode",
        "--disable-background-mode",
    ]);
    c
}
fn portable_root(here: &Path, mac: bool) -> Result<PathBuf> {
    let home = if mac && here.ends_with("Contents/MacOS") {
        here.ancestors().nth(3).ok_or("Missing app folder")?
    } else {
        here
    };
    Ok(home.join("Data"))
}
fn run() -> Result<()> {
    let bin = env::current_exe()?;
    let here = bin.parent().unwrap();
    let rel = if cfg!(target_os = "macos") {
        "../Resources/chrome-mac/Chromium.app/Contents/MacOS/Chromium"
    } else if cfg!(windows) {
        "chrome-win/chrome.exe"
    } else {
        "chrome-linux/chrome"
    };
    let exe = env::var_os("LUNA_ENGINE")
        .map(PathBuf::from)
        .unwrap_or_else(|| here.join(rel));
    let root = portable_root(here, cfg!(target_os = "macos"))?;
    #[cfg(target_os = "macos")]
    let root = if here
        .components()
        .any(|c| c.as_os_str() == "AppTranslocation")
        || fs::create_dir_all(&root).is_err()
    {
        let result=Command::new("/usr/bin/osascript").args(["-e",r#"POSIX path of (choose folder with prompt "Выберите папку с Luna.app для хранения Data / Select the Luna folder for portable data")"#]).output()?;
        if !result.status.success() {
            return Ok(());
        }
        let folder = String::from_utf8(result.stdout)?;
        let path = Path::new(folder.trim_end());
        if !path.is_absolute() {
            return Err("Invalid folder".into());
        }
        path.join("Data")
    } else {
        root
    };
    fs::create_dir_all(&root)?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&root, fs::Permissions::from_mode(0o700))?;
    }
    let lock = fs::OpenOptions::new()
        .create(true)
        .read(true)
        .write(true)
        .truncate(false)
        .open(root.join("luna.lock"))?;
    let request = root.join("show");
    if lock.try_lock().is_err() {
        fs::write(request, "1")?;
        return Ok(());
    }
    let server = Server::http("127.0.0.1:0")?;
    let host = server.server_addr().to_string();
    let token = secret();
    let mut launcher = start(&exe, &root.join("dashboard"));
    #[cfg(target_os = "macos")]
    if env::var_os("LUNA_DASHBOARD_TEST").is_some() {
        launcher.arg("--use-mock-keychain");
    }
    let mut dashboard = launcher
        .arg("--window-size=1280,890")
        .arg(format!("--app=http://{host}/#{token}"))
        .spawn()?;
    let mut app = App {
        root,
        exe,
        host,
        token,
        active: HashMap::new(),
    };
    loop {
        app.active
            .retain(|_, p| matches!(p.child.try_wait(), Ok(None)));
        if request.exists() {
            fs::remove_file(&request)?;
            if dashboard.try_wait()?.is_some() {
                dashboard = start(&app.exe, &app.root.join("dashboard"))
                    .arg("--window-size=1280,890")
                    .arg(format!("--app=http://{}/#{}", app.host, app.token))
                    .spawn()?;
            }
        }
        if dashboard.try_wait()?.is_some() && app.active.is_empty() {
            break;
        }
        let Some(mut req) = server.recv_timeout(Duration::from_millis(650))? else {
            continue;
        };
        if !req
            .headers()
            .iter()
            .any(|h| h.field.equiv("Host") && h.value.as_str() == app.host)
        {
            let _ = req.respond(Response::empty(403));
            continue;
        }
        let path = req.url().trim_start_matches('/').to_owned();
        if env::var_os("LUNA_DASHBOARD_TEST").is_some() {
            eprintln!("Luna request {}", path.split('?').next().unwrap_or(""));
        }
        let (body, mime, status) = if req.method() == &tiny_http::Method::Post {
            match app.handle(&mut req) {
                Ok(v) => (v.to_string().into_bytes(), "application/json", 200),
                Err(e) => (
                    json!({"error":e.to_string()}).to_string().into_bytes(),
                    "application/json",
                    400,
                ),
            }
        } else if let Some(bytes) = asset(if path.is_empty() { "index.html" } else { &path }) {
            (
                bytes.to_vec(),
                match path.rsplit('.').next().unwrap() {
                    "css" => "text/css",
                    "js" => "text/javascript",
                    "woff2" => "font/woff2",
                    "png" => "image/png",
                    "webp" => "image/webp",
                    _ => "text/html; charset=utf-8",
                },
                200,
            )
        } else {
            (vec![], "text/plain", 404)
        };
        let mut resp = Response::from_data(body).with_status_code(status);
        for (k, v) in [
            ("Content-Type", mime),
            ("Referrer-Policy", "no-referrer"),
            ("X-Frame-Options", "DENY"),
            ("Cache-Control", "no-store"),
            ("X-Content-Type-Options", "nosniff"),
        ] {
            resp.add_header(Header::from_bytes(k, v).unwrap())
        }
        let _ = req.respond(resp);
    }
    Ok(())
}
fn main() {
    if let Err(e) = run() {
        eprintln!("{e}");
        #[cfg(target_os="macos")]
        let _=Command::new("/usr/bin/osascript").args(["-e",r#"display alert "Luna" message "Не удалось запустить браузер. Переместите распакованную папку в Документы и проверьте доступ на запись." as critical"#]).status();
        #[cfg(not(target_os = "macos"))]
        if let Ok(p) = env::current_exe() {
            let _ = fs::write(p.with_file_name("Luna-error.txt"), e.to_string());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn narrow_ids() {
        assert!(id(&json!("../../")).is_err());
        assert!(id(&json!("f".repeat(36))).is_ok());
        assert!(id(&json!(secret())).is_ok());
    }
    #[test]
    fn fixed_asset_map() {
        assert!(asset("../settings.json").is_none());
        for n in 0..15 {
            assert!(asset(&format!("p{n}.png")).is_some())
        }
    }
    #[test]
    fn reject_paths() {
        use std::io::Write;
        let mut w = zip::ZipWriter::new(Cursor::new(vec![]));
        w.start_file("manifest.json", zip::write::SimpleFileOptions::default())
            .unwrap();
        w.write_all(br#"{"manifest_version":3,"name":"X"}"#)
            .unwrap();
        w.start_file("../outside", zip::write::SimpleFileOptions::default())
            .unwrap();
        let tmp = env::temp_dir().join(secret());
        assert!(import(&tmp, w.finish().unwrap().into_inner()).is_err());
        assert!(!tmp.join("addons/outside").exists());
    }
}

#[test]
fn portable_layout() {
    assert_eq!(
        portable_root(Path::new("/usb/Luna.app/Contents/MacOS"), true).unwrap(),
        Path::new("/usb/Data")
    );
    assert_eq!(
        portable_root(Path::new("/drive/folder"), false).unwrap(),
        Path::new("/drive/folder/Data")
    );
}
