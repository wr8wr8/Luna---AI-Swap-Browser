use std::net::{Ipv4Addr, Ipv6Addr};
pub fn proxy(input: &str) -> Result<String, &'static str> {
    if input.is_empty() {
        return Ok(String::new());
    }
    let (scheme, addr) = input.split_once("://").ok_or("Укажите протокол")?;
    if !matches!(scheme, "http" | "https" | "socks5") {
        return Err("Поддерживаются HTTP, HTTPS и SOCKS5");
    }
    let (host, port) = addr.rsplit_once(':').ok_or("Укажите порт")?;
    let port = port
        .parse::<u16>()
        .ok()
        .filter(|n| *n > 0)
        .ok_or("Порт должен быть от 1 до 65535")?;
    if let Some(ip) = host.strip_prefix('[').and_then(|v| v.strip_suffix(']')) {
        ip.parse::<Ipv6Addr>().map_err(|_| "Неверный IPv6")?;
    } else if host.bytes().all(|b| b.is_ascii_digit() || b == b'.') {
        host.parse::<Ipv4Addr>().map_err(|_| "Неверный IPv4")?;
    } else if host.len() > 253
        || host.split('.').any(|p| {
            p.is_empty()
                || p.len() > 63
                || p.starts_with('-')
                || p.ends_with('-')
                || !p.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
    {
        return Err("Нужен адрес без логина, пароля и пути");
    }
    Ok(format!("{scheme}://{host}:{port}"))
}
#[test]
fn validate() {
    for p in [
        "",
        "http://127.0.0.1:3128",
        "https://proxy.example.com:443",
        "socks5://[::1]:1080",
    ] {
        assert_eq!(proxy(p).unwrap(), p)
    }
    for p in [
        "http://u:p@host:80",
        "http://host:0",
        "https://host:65536",
        "http://a;direct:333",
        "socks4://example.com:1",
        "http://host/path:80",
    ] {
        assert!(proxy(p).is_err())
    }
}
