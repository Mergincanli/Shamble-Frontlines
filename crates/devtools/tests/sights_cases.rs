//! The sights' cases, natively (4d's aim line): this build's answers are the committed text's.

use std::path::{Path, PathBuf};

use devtools::files::{read_plain, write_plain};
use devtools::sights_cases::{check, made};

const FILE: &str = "sights-cases.txt";

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("vectors")
}

#[test]
fn this_build_makes_the_committed_cases() {
    let made = made();
    let broken: Vec<&str> = made
        .lines()
        .filter(|line| line.starts_with("broken:"))
        .collect();
    assert!(
        broken.is_empty(),
        "{} broken lines:\n{}",
        broken.len(),
        broken.join("\n")
    );
    if std::env::var("SHAMBLE_WRITE_SIGHTS").as_deref() == Ok("1") {
        write_plain(&folder(), FILE, made.as_bytes()).expect("the cases' file");
    }
    let bytes = read_plain(&folder(), FILE).unwrap_or_else(|why| panic!("{why}"));
    let committed = String::from_utf8(bytes).expect("text");
    assert_eq!(check(&committed), "");
}
