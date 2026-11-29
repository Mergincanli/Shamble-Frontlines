//! Nothing of a match lives outside its state (PM-0004-17): two matches in one process, stepped in turn, each give
//! exactly the hashes they give alone. The two are the movement recording and the first one: they differ in their
//! seed and in their input stream, and each runs on its own frozen content. Until a system draws a random number
//! (change-set 8) the seed moves only the whole-state column; the input streams make the shared columns differ too.

use std::path::Path;

use devtools::compare::{Column, first_difference};
use devtools::files::{frozen, read_plain};
use devtools::recording::{Recording, parse_hashes};
use devtools::replay::{Replay, replay};
use devtools::scripts::{Content, first_loop, walk};

#[test]
fn two_matches_stepped_in_turn_each_give_their_own_hashes() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings");
    let bundles =
        ["walk", "first-loop"].map(|name| frozen(&folder, name).expect("the frozen content"));
    let (first, second) = (
        walk(&Content::of(&bundles[0], "test-scene")),
        first_loop(&Content::of(&bundles[1], "test-scene")),
    );
    let alone = [(&first, &bundles[0]), (&second, &bundles[1])]
        .map(|(recording, bundle)| replay(recording, bundle).expect("it replays"));
    // The two are different matches: their hashes differ in both columns.
    for column in [Column::Shared, Column::Whole] {
        assert!(first_difference(&alone[0], &alone[1], column).is_some());
    }
    let mut a = Replay::new(&first, &bundles[0]).expect("it replays");
    let mut b = Replay::new(&second, &bundles[1]).expect("it replays");
    let mut together = [Vec::new(), Vec::new()];
    // In turn, and unevenly: one step of the first, then one or two of the second while it has any.
    for round in 0..2_400u32 {
        together[0].extend(a.next());
        for _ in 0..=round % 2 {
            together[1].extend(b.next());
        }
    }
    assert_eq!((together[0].len(), together[1].len()), (2_400, 1_800));
    assert_eq!((a.not_finite(), b.not_finite()), (None, None));
    for (alone, together) in alone.iter().zip(&together) {
        for column in [Column::Shared, Column::Whole] {
            assert_eq!(first_difference(alone, together, column), None);
        }
    }
    // And the first of them is the committed recording: its hashes are the file's.
    let bytes = read_plain(&folder, "walk.rec").expect("the committed recording");
    assert_eq!(Recording::decode(&bytes).as_ref(), Ok(&first));
    let hashes = read_plain(&folder, "walk.hashes").expect("its hashes file");
    let hashes = String::from_utf8(hashes).expect("its hashes file is text");
    let file = parse_hashes(&bytes, &hashes).expect("its hashes file reads");
    assert_eq!(file, together[0]);
}
