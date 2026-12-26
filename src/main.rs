#![cfg_attr(target_os = "windows", windows_subsystem = "windows")]
mod network;
use serde_json::{json, Value};
use std::{
    env, fs,
    io::{Cursor, Read},
    path::Path,
};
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

fn request() -> Result<Value> {
    let mut args = env::args_os().skip(1);
    let op = args.next().ok_or("command")?;
    let dir = args.next().ok_or("directory")?;
    let root = Path::new(&dir);
    let file = root.join("settings.json");
    let mut data = vec![];
    std::io::stdin().take(33554433).read_to_end(&mut data)?;
    if data.len() > 33554432 {
        return Err("Maximum 32 MiB".into());
    }
    if op == "zip" {
        return import(root, data);
    }
    if op == "state" {
        return if file.exists() {
            Ok(serde_json::from_slice(&fs::read(file)?)?)
        } else {
            Ok(Value::Null)
        };
    }
    let v: Value = serde_json::from_slice(&data)?;
    match op.to_str().unwrap_or_default() {
        "proxy" => Ok(json!(network::proxy(v.as_str().ok_or("Invalid proxy")?)?)),
        "save" => {
            for profile in v["profiles"].as_array().ok_or("Missing profiles")? {
                id(&profile["id"])?;
                network::proxy(profile["proxy"].as_str().unwrap_or_default())?;
            }
            let tmp = root.join("settings.tmp");
            fs::write(&tmp, data)?;
            fs::rename(tmp, file)?;
            Ok(json!(true))
        }
        _ => Err("Unknown command".into()),
    }
}
fn main() {
    println!(
        "{}",
        request().unwrap_or_else(|e| json!({"error":e.to_string()}))
    );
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
