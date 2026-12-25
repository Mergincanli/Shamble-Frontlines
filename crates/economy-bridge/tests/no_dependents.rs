//! The economy scene's wall, crate side (engine-architect's Low 1 on the scene's first pull request): no crate of the
//! workspace (`crates/*`) but the bridge itself names the bridge in its manifest, outside comments, nor does the root
//! manifest (a member can take a renamed bridge from its `[workspace.dependencies]`), so no game crate can depend on
//! the test bench. A text rule: a dependency's name, a renamed package and a path all count. The source side is
//! packages/e2e/tests/economy-scene/walls.spec.ts.

use std::fs;
use std::path::Path;

/// Whether a manifest's text names the bridge outside its comments, as the crate's name or its library's.
fn names(manifest: &str) -> bool {
    manifest.lines().any(|line| {
        let code = line.split('#').next().unwrap_or_default();
        code.contains("economy-bridge") || code.contains("economy_bridge")
    })
}

/// The folders under `crates/` whose manifest names the bridge, in order.
fn askers() -> Vec<String> {
    let crates = Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("the bridge sits in the crates folder");
    let mut found = Vec::new();
    for entry in fs::read_dir(crates).expect("the crates folder reads") {
        let folder = entry.expect("a folder of crates/ reads").path();
        let Ok(manifest) = fs::read_to_string(folder.join("Cargo.toml")) else {
            continue;
        };
        if names(&manifest) {
            let name = folder.file_name().expect("a folder has a name");
            found.push(name.to_string_lossy().into_owned());
        }
    }
    let root = fs::read_to_string(crates.join("../Cargo.toml")).expect("the root manifest reads");
    if names(&root) {
        found.push("the root manifest".to_owned());
    }
    found.sort();
    found
}

#[test]
fn no_crate_but_the_bridge_names_the_bridge() {
    assert_eq!(askers(), ["economy-bridge"]);
}

#[test]
fn a_manifest_that_asks_for_the_bridge_names_it_and_a_comment_does_not() {
    for asks in [
        "[dependencies]\neconomy-bridge = { path = \"../economy-bridge\" }\n",
        "[dev-dependencies]\nbench = { package = \"economy-bridge\", path = \"../bench\" }\n",
        "[dependencies.economy-bridge]\npath = \"../economy-bridge\"\n",
        "[target.'cfg(test)'.dependencies]\nscene = { path = \"../economy_bridge\" }\n",
    ] {
        assert!(names(asks), "{asks}");
    }
    for clean in [
        "[dependencies]\nsim = { path = \"../sim\" } # not economy-bridge\n",
        "# economy-bridge is the scene's own\n[package]\nname = \"room\"\n",
    ] {
        assert!(!names(clean), "{clean}");
    }
}
