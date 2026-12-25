//! The state rule, read from the source (rust-reviewer's 11.7 row 27, T-A; engine-architect's block 7, B1): every
//! field of `struct World` is named in both of `World::visit`'s and `World::visit_shared`'s patterns and bound in
//! exactly one of them; the shared one binds all of what it names, with no `_` in it but `seed: _` and no `..`; and
//! `visit_row`'s pattern binds every field of `struct Soldier`, with no `_` and no `..`. So nothing can join the state
//! without being hashed, nor be hashed into the wrong part: a field left out of the shared bytes (a `counts: _`, the
//! newest command's move written `move_x: _`) is red here even where the compiler is content. It reads world.rs and
//! soldiers.rs as text, with the tokenizer the layering test and the content panic scan share.

use std::fs;
use std::path::Path;

// Its tokenizer only: the marking of test-only code is the layering test's and the panic scan's.
#[path = "support/marking.rs"]
#[allow(dead_code)]
mod marking;

use marking::{Token, tokens};

fn read(file: &str) -> String {
    let path = Path::new(env!("CARGO_MANIFEST_DIR")).join("src").join(file);
    fs::read_to_string(&path).expect("the simulation's source reads")
}

fn is(t: &[Token], at: usize, text: &str) -> bool {
    t.get(at)
        .is_some_and(|token| token.text == text && !token.raw)
}

/// The tokens inside the brackets that open at `open`, up to their match.
fn inside(t: &[Token], open: usize) -> &[Token] {
    let mut depth = 0_usize;
    for (at, token) in t.iter().enumerate().skip(open) {
        match token.text.as_str() {
            "{" | "[" | "(" => depth += 1,
            "}" | "]" | ")" => {
                depth -= 1;
                if depth == 0 {
                    return &t[open + 1..at];
                }
            }
            _ => {}
        }
    }
    &t[open + 1..]
}

/// The tokens at the top level of `tokens` (no bracket open), split at each comma.
fn items(tokens: &[Token]) -> Vec<&[Token]> {
    let (mut out, mut depth, mut start) = (Vec::new(), 0_usize, 0);
    for (at, token) in tokens.iter().enumerate() {
        match token.text.as_str() {
            "{" | "[" | "(" | "<" => depth += 1,
            "}" | "]" | ")" | ">" => depth = depth.saturating_sub(1),
            "," if depth == 0 => {
                out.push(&tokens[start..at]);
                start = at + 1;
            }
            _ => {}
        }
    }
    out.push(&tokens[start..]);
    out.into_iter().filter(|item| !item.is_empty()).collect()
}

/// The field names of `struct NAME { .. }`, in order.
fn fields(t: &[Token], name: &str) -> Vec<String> {
    let Some(at) = (0..t.len()).find(|&at| is(t, at, "struct") && is(t, at + 1, name)) else {
        return Vec::new();
    };
    let Some(open) = (at..t.len()).find(|&at| is(t, at, "{")) else {
        return Vec::new();
    };
    items(inside(t, open))
        .into_iter()
        .filter_map(|item| {
            // Attributes and a visibility come before the name; the name is the word before the first `:`.
            let colon = item.iter().position(|token| token.text == ":")?;
            item.get(colon.checked_sub(1)?)
                .map(|token| token.text.clone())
        })
        .collect()
}

/// The pattern `let HEAD { .. }` in the body of `fn FUNCTION`: its tokens between the braces.
fn pattern<'t>(t: &'t [Token], function: &str, head: &str) -> Option<&'t [Token]> {
    let start = (0..t.len())
        .find(|&at| is(t, at, "fn") && is(t, at + 1, function) && is(t, at + 2, "("))?;
    let at = (start..t.len())
        .find(|&at| is(t, at, "let") && is(t, at + 1, head) && is(t, at + 2, "{"))?;
    Some(inside(t, at + 2))
}

/// A pattern's fields: each one's name, and the tokens of its sub-pattern (a shorthand field binds its own name).
fn bindings(pattern: &[Token]) -> Vec<(String, Vec<String>)> {
    items(pattern)
        .into_iter()
        .map(|item| {
            let name = item[0].text.clone();
            let sub = if item.len() > 2 && item[1].text == ":" {
                &item[2..]
            } else {
                item
            };
            (name, sub.iter().map(|token| token.text.clone()).collect())
        })
        .collect()
}

/// Whether a sub-pattern drops something: a `_` anywhere in it, or a `..`.
fn drops(sub: &[String]) -> bool {
    sub.iter().any(|text| text == "_")
        || sub.windows(2).any(|pair| pair[0] == "." && pair[1] == ".")
}

/// Every breach of the state rule in this world.rs, this soldiers.rs and this shot.rs.
fn breaches(world_rs: &str, soldiers_rs: &str, shot_rs: &str) -> Vec<String> {
    let (world, soldiers, shots) = (tokens(world_rs), tokens(soldiers_rs), tokens(shot_rs));
    let mut found = Vec::new();
    let state = fields(&world, "World");
    let (Some(whole), Some(shared), Some(row), Some(shot)) = (
        pattern(&world, "visit", "Self"),
        pattern(&world, "visit_shared", "Self"),
        pattern(&world, "visit_row", "Soldier"),
        pattern(&world, "visit_shot", "Shot"),
    ) else {
        return vec![
            "a pattern of visit, visit_shared, visit_row or visit_shot is missing".to_owned(),
        ];
    };
    let (whole, shared, row, shot) = (
        bindings(whole),
        bindings(shared),
        bindings(row),
        bindings(shot),
    );
    let bound = |list: &[(String, Vec<String>)], field: &str| {
        list.iter()
            .find(|(name, _)| name == field)
            .map(|(_, sub)| sub != &["_"])
    };
    for field in &state {
        match (bound(&whole, field), bound(&shared, field)) {
            (Some(a), Some(b)) if a != b => {}
            (Some(_), Some(_)) => found.push(format!(
                "World.{field} is bound in both or in neither of visit and visit_shared"
            )),
            _ => found.push(format!(
                "World.{field} is not named in both of visit and visit_shared"
            )),
        }
    }
    // The shared pattern writes `_` only for a field of the authority's part: one `visit` binds (the seed, the
    // spread stream's place, the tick's shots).
    for (name, sub) in &shared {
        let authority = sub == &["_"] && bound(&whole, name) == Some(true);
        if !authority && drops(sub) {
            found.push(format!(
                "visit_shared drops part of World.{name}: {}",
                sub.join(" ")
            ));
        }
    }
    for (list, what) in [(&whole, "visit"), (&shared, "visit_shared")] {
        for (name, _) in list.iter().filter(|(name, _)| !state.contains(name)) {
            found.push(format!("{what} names {name}, which is no field of World"));
        }
    }
    let soldier = fields(&soldiers, "Soldier");
    for field in &soldier {
        match row.iter().find(|(name, _)| name == field) {
            Some((_, sub)) if !drops(sub) => {}
            _ => found.push(format!("visit_row does not bind Soldier.{field}")),
        }
    }
    for (name, sub) in row
        .iter()
        .filter(|(name, sub)| !soldier.contains(name) || drops(sub))
    {
        found.push(format!(
            "visit_row's {name} is no bound field of Soldier: {}",
            sub.join(" ")
        ));
    }
    // A shot of the tick's list as `visit_row` is to a soldier (the advisor agent's condition 5 for the shot).
    let fired = fields(&shots, "Shot");
    for field in &fired {
        match shot.iter().find(|(name, _)| name == field) {
            Some((_, sub)) if !drops(sub) => {}
            _ => found.push(format!("visit_shot does not bind Shot.{field}")),
        }
    }
    for (name, sub) in shot
        .iter()
        .filter(|(name, sub)| !fired.contains(name) || drops(sub))
    {
        found.push(format!(
            "visit_shot's {name} is no bound field of Shot: {}",
            sub.join(" ")
        ));
    }
    found
}

#[test]
fn every_field_of_the_state_is_hashed_once_in_its_own_part() {
    let (world, soldiers, shot) = (read("world.rs"), read("soldiers.rs"), read("shot.rs"));
    assert_eq!(breaches(&world, &soldiers, &shot), Vec::<String>::new());
    // What the reading itself sees: the world's eight fields (the authority's three since the shot, and the counts
    // down since the dummy), the row's twelve (his health since the dummy), a shot's eight (the hit and its damage).
    let world_tokens = tokens(&world);
    assert_eq!(
        fields(&world_tokens, "World"),
        [
            "tick",
            "player",
            "soldiers",
            "seed",
            "spread",
            "shots",
            "shot_count",
            "down"
        ]
    );
    assert_eq!(fields(&tokens(&soldiers), "Soldier").len(), 12);
    assert_eq!(fields(&tokens(&shot), "Shot").len(), 8);
}

/// Each planted copy breaks the rule, and is named.
#[test]
fn each_planted_breach_of_the_state_rule_is_red() {
    let (world, soldiers, shot) = (read("world.rs"), read("soldiers.rs"), read("shot.rs"));
    let planted = |from: &[(&str, &str)]| {
        let mut text = world.clone();
        for (old, new) in from {
            assert!(
                text.contains(old),
                "the plant's anchor {old:?} is in world.rs"
            );
            text = text.replacen(old, new, 1);
        }
        breaches(&text, &soldiers, &shot)
    };
    // A count of queries joins the world and is left out of both patterns.
    let counts = planted(&[
        (
            "    down: [ComeBack; MAX_SOLDIERS],\n}",
            "    down: [ComeBack; MAX_SOLDIERS],\n    counts: QueryCounts,\n}",
        ),
        (
            "            down,\n        } = self;",
            "            down,\n            counts: _,\n        } = self;",
        ),
        (
            "            down: _,\n        } = self;",
            "            down: _,\n            counts: _,\n        } = self;",
        ),
    ]);
    assert!(
        counts
            .iter()
            .any(|line| line.contains("World.counts is bound in both or in neither")),
        "{counts:?}"
    );
    assert!(
        counts
            .iter()
            .any(|line| line.contains("visit_shared drops part of World.counts")),
        "{counts:?}"
    );
    // The record as the whole command, its move and aim dropped from the shared bytes.
    let record = planted(&[(
        "player: PlayerRecord { buttons, presses },",
        "player: PlayerCommand { buttons, presses, move_x: _, move_y: _, aim: _ },",
    )]);
    assert!(
        record
            .iter()
            .any(|line| line.contains("visit_shared drops part of World.player")),
        "{record:?}"
    );
    // A field bound in both parts, and the rest of a pattern dropped by `..`.
    let both = planted(&[(
        "            tick: _,\n            player: _,",
        "            tick,\n            player: _,",
    )]);
    assert!(
        both.iter()
            .any(|line| line.contains("World.tick is bound in both")),
        "{both:?}"
    );
    let rest = planted(&[(
        "            down: _,\n        } = self;",
        "            down: _,\n            ..\n        } = self;",
    )]);
    assert!(!rest.is_empty(), "{rest:?}");
    // The authority's part: a field `visit` writes `_` while `visit_shared` writes `_` too is bound in neither.
    let neither = planted(&[(
        "            spread,\n            shots,",
        "            spread: _,\n            shots,",
    )]);
    assert!(
        neither
            .iter()
            .any(|line| line.contains("World.spread is bound in both or in neither")),
        "{neither:?}"
    );
    // A shot's field written `_`, and its last two left to `..` (condition 5).
    for (old, new, field) in [
        ("        stop,\n", "        stop: _,\n", "stop"),
        (
            "        hit,\n        damage,\n    } = row;",
            "        ..\n    } = row;",
            "damage",
        ),
    ] {
        let shot = planted(&[(old, new)]);
        let named = format!("visit_shot does not bind Shot.{field}");
        assert!(shot.contains(&named), "{shot:?}");
    }
    // A row's field written `_`, and the row's last fields left to `..`. Then the weapon, whose own pattern sits
    // inside the row's: one of its fields written `_`, and its last two left to `..`.
    let weapon_close = "                reload,\n                stowed,\n            },\n        health,\n    } = row;";
    for (old, new, field) in [
        (
            "        held_move,\n",
            "        held_move: _,\n",
            "held_move",
        ),
        (
            "        pull,\n        weapon:\n            Weapon {\n",
            "        ..\n    } = row;\n    let _ = Weapon {\n",
            "pull",
        ),
        (
            weapon_close,
            "                reload,\n                stowed: _,\n            },\n        health,\n    } = row;",
            "weapon",
        ),
        (
            weapon_close,
            "                ..\n            },\n        health,\n    } = row;",
            "weapon",
        ),
        (
            "            },\n        health,\n    } = row;",
            "            },\n        health: _,\n    } = row;",
            "health",
        ),
    ] {
        let row = planted(&[(old, new)]);
        let named = format!("visit_row does not bind Soldier.{field}");
        assert!(row.contains(&named), "{row:?}");
    }
}
