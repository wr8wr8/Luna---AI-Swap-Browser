use std::{env, fs, path::Path};
fn main() {
    println!("cargo:rerun-if-changed=ui");
    let mut src = String::from("fn asset(key:&str)->Option<&'static [u8]>{match key{");
    let bundle = [
        "lucide.min.js",
        "engines.js",
        "api.js",
        "app.js",
        "prefs.js",
    ]
    .map(|name| fs::read_to_string(Path::new("ui").join(name)).unwrap())
    .join("\n;\n");
    let file = Path::new(&env::var("OUT_DIR").unwrap()).join("dashboard.js");
    fs::write(&file, bundle).unwrap();
    src += &format!("\"dashboard.js\"=>Some(include_bytes!({file:?})),");
    for f in fs::read_dir("ui").unwrap().flatten() {
        let name = f.file_name().to_string_lossy().to_string();
        if !name.starts_with("browser") {
            src += &format!(
                "{name:?}=>Some(include_bytes!({:?})),",
                f.path().canonicalize().unwrap()
            );
        }
    }
    src += "_=>None}}";
    fs::write(
        Path::new(&env::var("OUT_DIR").unwrap()).join("assets.rs"),
        src,
    )
    .unwrap();
}
