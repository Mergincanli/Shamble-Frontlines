//! Real links for a caller with no async runtime of its own (B3: npt-lab's `netreplay`, which replays a recording over
//! both real transports for PM-0001-30): a small I/O runtime, a client link to the room over WebTransport or WebSocket
//! with the room's certificate pinned, and the room's token file read by the load's own reader under its cap. The
//! caller polls and sends on its links from its own thread, on [`crate::now_ns`]'s clock; nothing here steps a client.

use std::fs::File;
use std::io::{self, Read};
use std::net::SocketAddr;

use npt_link::Link;

use crate::load::{now_ns, tokens};

/// The token file's cap (load.rs's: one short line a slot, far below it).
const TOKENS_CAP: u64 = 8 * 1024;

/// A client's link, free to move between threads.
pub type ClientLink = Box<dyn Link + Send>;

/// The I/O runtime the links run on. A link starts Connecting: its state moves as its holder polls it.
pub struct NetLinks {
    rt: tokio::runtime::Runtime,
}

impl NetLinks {
    /// # Errors
    /// The runtime could not be started.
    pub fn new() -> io::Result<NetLinks> {
        let mut rt = tokio::runtime::Builder::new_multi_thread();
        let rt = rt.worker_threads(2).enable_all().build()?;
        Ok(NetLinks { rt })
    }

    /// A WebTransport client link to the room at `to`, its certificate pinned by its SHA-256, `pin`.
    ///
    /// # Errors
    /// The client could not be made.
    pub fn wt(&self, to: SocketAddr, pin: [u8; 32]) -> io::Result<ClientLink> {
        let _in = self.rt.enter();
        Ok(Box::new(npt_net::WtClient::connect(to, pin, now_ns)?))
    }

    /// A WebSocket client link to the room at `to` under the server name `name`, its certificate pinned by `pin`.
    ///
    /// # Errors
    /// The client could not be made.
    pub fn ws(&self, to: SocketAddr, name: &str, pin: [u8; 32]) -> io::Result<ClientLink> {
        let _in = self.rt.enter();
        Ok(Box::new(npt_net::WsClient::connect(to, name, pin, now_ns)?))
    }
}

/// 32 bytes from 64 lowercase hex digits (the hash file's `value_hex`); `None` for anything else.
pub fn pin_from_hex(hex: &str) -> Option<[u8; 32]> {
    let digits = hex.len() == 64 && hex.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'));
    let byte = |i: usize| u8::from_str_radix(&hex[2 * i..2 * i + 2], 16).unwrap_or(0);
    digits.then(|| std::array::from_fn(byte))
}

/// The room's token file at `path`, read under its cap by the load's own reader: the tokens of slots 0 to `n` - 1.
///
/// # Errors
/// The file cannot be read, is above the cap, or does not hold `n` slots' lines. No error holds a token's text.
pub fn read_tokens(path: &str, n: usize) -> Result<Vec<[u8; 16]>, String> {
    let mut text = Vec::new();
    let read = File::open(path).and_then(|f| f.take(TOKENS_CAP + 1).read_to_end(&mut text));
    read.map_err(|e| format!("the token file: {e}"))?;
    if text.len() as u64 > TOKENS_CAP {
        return Err(format!("the token file is above {TOKENS_CAP} bytes"));
    }
    tokens(&text, n)
}

#[cfg(test)]
mod tests {
    use super::*;
    use npt_link::LinkState;

    fn file(name: &str, text: &str) -> String {
        let path = std::env::temp_dir().join(format!("npt-links-{}-{name}", std::process::id()));
        std::fs::write(&path, text).expect("written");
        path.to_str().expect("utf-8").to_owned()
    }

    #[test]
    fn b3_a_pin_is_64_lowercase_hex_digits_and_nothing_else() {
        let good = "0f".repeat(32);
        assert_eq!(pin_from_hex(&good), Some([0x0f; 32]));
        for bad in ["0F".repeat(32), "0g".repeat(32), format!("{good}00")] {
            assert_eq!(pin_from_hex(&bad), None, "{bad}");
        }
    }

    #[test]
    fn b3_the_token_file_is_read_under_its_cap_and_no_error_holds_a_token() {
        let secret = format!("{}A", "B".repeat(21));
        let two = format!("0 nptj_{}\n1 nptj_{secret}\n", "A".repeat(22));
        let good = file("good", &two);
        let bad = file("bad", &format!("0 nptx_{secret}\n"));
        let big = file("big", &format!("0 nptj_{secret}\n").repeat(400));
        let read = read_tokens(&good, 2).expect("read");
        assert_eq!((read.len(), read[0]), (2, [0; 16]));
        let missing = "/nonexistent/npt-tokens".to_owned();
        for (path, n) in [(&good, 3), (&bad, 1), (&big, 1), (&missing, 1)] {
            let e = read_tokens(path, n).expect_err("refused");
            assert!(!e.contains(&secret), "{e}");
        }
        for f in [good, bad, big] {
            std::fs::remove_file(f).expect("removed");
        }
    }

    #[test]
    fn b3_a_link_starts_connecting_and_reads_closed_when_no_room_answers() {
        let links = NetLinks::new().expect("a runtime");
        let port = std::net::TcpListener::bind("127.0.0.1:0").and_then(|l| l.local_addr());
        let addr = SocketAddr::from(([127, 0, 0, 1], port.expect("a port").port()));
        let wt = links.wt(addr, [0; 32]).expect("a client");
        assert_eq!(wt.state(), LinkState::Connecting);
        let mut ws = links.ws(addr, "localhost", [0; 32]).expect("a client");
        let t0 = now_ns();
        while ws.state() == LinkState::Connecting && now_ns() - t0 < 5_000_000_000 {
            let _ = ws.poll_recv(now_ns());
            std::thread::sleep(std::time::Duration::from_millis(1));
        }
        assert_eq!(ws.state(), LinkState::Closed, "the port is closed");
    }
}
