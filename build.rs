use std::{env, fs, path::Path};
fn main() {
    println!("cargo:rerun-if-changed=ui");
    let mut src = String::from("fn asset(key:&str)->Option<&'static [u8]>{match key{");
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
