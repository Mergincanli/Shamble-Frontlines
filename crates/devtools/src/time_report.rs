//! The time unit's rounding report (ADR 0004 part 4; PM-0004-11): every duration of the old game's tuning in whole
//! units of a 3,000th of a second, with what the rounding costs, and the same count for other units a second, so
//! that the figure chosen stands beside the ones it was chosen over. The durations come from
//! `vectors/legacy-durations.txt` (`packages/client/scripts/legacy-extract.mjs` writes it from the tuning file and
//! the reviewed list of duration fields); the report is `vectors/time-report.txt`, and a test holds the committed
//! file to what this module makes. After the old game's rows stand the game's own gun's three durations, read from
//! its table in the content folder (`gun_rows`; from Shoot's first half, the trigger).
//!
//! Each duration is converted twice: by the content crate's own conversion, on the double its text reads as, and by
//! whole-number arithmetic on the text's own digits. The two must agree, or the report fails. It fails as well when
//! a rule's interval is shorter than one tick at 30 Hz: the simulation could not tell such an interval from a tick.

use std::fmt::Write as _;
use std::path::Path;

use content::number::parse_number;
use content::time::{UNITS_PER_SECOND, units_from_seconds};

use crate::files::{read_plain, write_plain};

/// The extract the report reads and the file it is.
pub const DURATIONS: &str = "legacy-durations.txt";
pub const REPORT: &str = "time-report.txt";
/// The units a second the report compares; the one chosen is `UNITS_PER_SECOND`.
pub const CANDIDATES: [u32; 5] = [60, 600, 3_000, 6_000, 60_000];
/// The game's own gun table, from the content folder, and its durations with each one's kind in the report.
pub const GUN: &str = "weapons/smg.json";
pub const GUN_DURATIONS: [(&str, &str); 3] = [
    ("fire_interval_s", "rules"),
    ("sprint_to_fire_delay_s", "wait"),
    ("click_kept_within_s", "wait"),
];

/// A duration's text as a whole number over a power of ten, in seconds: `0.072` is 72 over 10^3, and `280` in
/// milliseconds is 280 over 10^3.
fn exact(text: &str, unit: &str) -> Result<(u128, u32), String> {
    let (whole, fraction) = text.split_once('.').unwrap_or((text, ""));
    let digits = format!("{whole}{fraction}");
    let plain =
        !whole.is_empty() && digits.len() <= 30 && digits.bytes().all(|byte| byte.is_ascii_digit());
    let number = digits
        .parse()
        .ok()
        .filter(|_| plain)
        .ok_or(format!("{text:?} is not a plain decimal"))?;
    Ok((
        number,
        fraction.len() as u32 + if unit == "ms" { 3 } else { 0 },
    ))
}

/// `number / 10^places` seconds in units of a `per_second`th: the nearest whole count (half goes up), whether that
/// count is the duration with nothing rounded, and how far the rounding moved it, in millionths of the duration.
fn units_exact(number: u128, places: u32, per_second: u32) -> (u128, bool, u128) {
    let (scaled, scale) = (number * u128::from(per_second), 10_u128.pow(places));
    let units = (scaled + scale / 2) / scale;
    let off = (units * scale).abs_diff(scaled).saturating_mul(1_000_000) / scaled.max(1);
    (units, scaled.is_multiple_of(scale), off)
}

/// A count of hundredths as a decimal: `216` is `2.16`.
fn hundredths(count: u128) -> String {
    format!("{}.{:02}", count / 100, count % 100)
}

/// One duration's units and its row of the report: converted by the content crate's own conversion, on the double
/// the content reader makes of the text, and by whole-number arithmetic on the text's digits.
///
/// # Errors
/// A text that is no plain decimal or that the content reader refuses, and a duration the two conversions disagree
/// on, each by its path.
fn row(path: &str, unit: &str, kind: &str, text: &str) -> Result<(u32, String), String> {
    let (number, places) = exact(text, unit).map_err(|why| format!("{path}: {why}"))?;
    let read = parse_number(text.as_bytes())
        .map_err(|error| format!("{path}: {text} is refused: {error:?}"))?;
    let seconds = if unit == "ms" { read / 1_000.0 } else { read };
    let units =
        units_from_seconds(seconds).map_err(|error| format!("{path}: {text} {unit}: {error:?}"))?;
    let (whole, exact, off) = units_exact(number, places, UNITS_PER_SECOND);
    if u128::from(units) != whole {
        return Err(format!(
            "{path}: the conversion gives {units} units where the text's digits give {whole}"
        ));
    }
    let note = match (exact, kind) {
        (true, _) => "exact".to_owned(),
        (false, "step") => "rounded: the old game's own step, which the tick replaces".to_owned(),
        (false, _) => format!("rounded by {off} millionths"),
    };
    let per_tick = |hz: u32| {
        hundredths(u128::from(units) * u128::from(hz) * 100 / u128::from(UNITS_PER_SECOND))
    };
    let line = format!(
        "{path}\t{unit}\t{kind}\t{text}\t{units}\t{}\t{}\t{note}\n",
        per_tick(30),
        per_tick(60)
    );
    Ok((units, line))
}

/// The gun's rows, which follow the old game's in the report: the three durations of the game's own gun table
/// (`content/weapons/smg.json`), each read from the table's own text, one member a line as the game's writer writes
/// it, and converted as every row is. The fire interval is a rule's interval, held to one tick at 30 Hz as the old
/// game's are; the two waits may be 0.
///
/// # Errors
/// A duration that does not stand once in the text, what `row` refuses, and a fire interval under one tick.
pub fn gun_rows(table: &str) -> Result<String, String> {
    let mut rows = format!(
        "# The game's own gun, {GUN}: its three durations, converted the same two ways (a wait may be 0)\n"
    );
    for (field, kind) in GUN_DURATIONS {
        let head = format!("  \"{field}\": ");
        let mut found = table
            .lines()
            .filter_map(|line| line.strip_prefix(head.as_str()));
        let (Some(text), None) = (found.next(), found.next()) else {
            return Err(format!("{GUN}: {field} does not stand once in the table"));
        };
        let text = text.trim_end_matches(',');
        let (units, line) = row(&format!("{GUN}:{field}"), "s", kind, text)?;
        if kind == "rules" && units < UNITS_PER_SECOND / 30 {
            return Err(format!(
                "a rule's interval shorter than one tick at 30 Hz: {GUN}:{field} ({text} s, {units} units)"
            ));
        }
        rows.push_str(&line);
    }
    Ok(rows)
}

/// The report's text for the durations extract's text.
///
/// # Errors
/// An extract that is not one, a duration the two conversions disagree on, or a rule's interval under one tick at
/// 30 Hz, each by its path.
pub fn report(durations: &str) -> Result<String, String> {
    let mut lines = durations.lines();
    let first = lines.next().unwrap_or("");
    let mut rows = String::new();
    // Per candidate: how many durations it holds without rounding, and the worst rounding with its path.
    let mut held = CANDIDATES.map(|_| (0_u32, 0_u128, String::new()));
    let (mut count, mut short) = (0_u32, Vec::new());
    for line in lines {
        let fields: Vec<&str> = line.split('\t').collect();
        let [
            path,
            unit @ ("s" | "ms"),
            kind @ ("rules" | "look" | "step"),
            text,
        ] = fields[..]
        else {
            return Err(format!("not a path, a unit, a kind and a text: {line:?}"));
        };
        count += 1;
        let (number, places) = exact(text, unit).map_err(|why| format!("{path}: {why}"))?;
        for (candidate, (whole, worst, at)) in CANDIDATES.iter().zip(&mut held) {
            let (_, exact, off) = units_exact(number, places, *candidate);
            *whole += u32::from(exact);
            if !exact && (off > *worst || at.is_empty()) {
                (*worst, *at) = (off, format!("{path} {text} {unit}"));
            }
        }
        let (units, line) = row(path, unit, kind, text)?;
        if kind == "rules" && units < UNITS_PER_SECOND / 30 {
            short.push(format!("{path} ({text} {unit}, {units} units)"));
        }
        rows.push_str(&line);
    }
    if first.rsplit(' ').next() != Some(count.to_string().as_str())
        || !first.starts_with("shamble-legacy-durations 1 ")
    {
        return Err(format!(
            "the extract's first line is {first:?}, and it holds {count} durations"
        ));
    }
    if !short.is_empty() {
        return Err(format!(
            "rules' intervals shorter than one tick at 30 Hz ({}): {}",
            short.len(),
            short.join(", ")
        ));
    }
    let mut text = format!(
        "shamble-time-report 1 {count}\n# The time unit is {UNITS_PER_SECOND} units a second: {} a tick at 30 Hz, {} at 60 Hz. The durations are those of\n\
         # {first}\n# Units a second, compared: how many of the {count} durations each holds without rounding, and the worst rounding.\n",
        UNITS_PER_SECOND / 30,
        UNITS_PER_SECOND / 60
    );
    for (candidate, (whole, worst, at)) in CANDIDATES.iter().zip(&held) {
        let chosen = if *candidate == UNITS_PER_SECOND {
            " (the unit)"
        } else {
            ""
        };
        let worst = match (at.is_empty(), *worst) {
            (true, _) => "no rounding".to_owned(),
            (false, 0) => format!("worst under one millionth ({at})"),
            (false, worst) => format!("worst {worst} millionths ({at})"),
        };
        let _ = writeln!(
            text,
            "candidate {candidate}{chosen}: {whole} of {count} without rounding; {worst}"
        );
    }
    text.push_str("# path, unit, kind, text as written, units, ticks at 30 Hz, ticks at 60 Hz, note (tab-separated)\n");
    Ok(text + &rows)
}

/// Makes the report from the extract in `folder` and the gun's table in the content folder `content`; with `check`,
/// compares it with the committed report and writes nothing, else writes it. The line to print comes back.
///
/// # Errors
/// What `report` and `gun_rows` give, a file that is no plain file, or a committed report that is not what this
/// build makes.
pub fn run(folder: &Path, content: &Path, check: bool) -> Result<String, String> {
    let durations = String::from_utf8(read_plain(folder, DURATIONS)?)
        .map_err(|_| format!("{DURATIONS} is not text"))?;
    let (gun_folder, gun_file) = GUN.split_once('/').unwrap_or(("", GUN));
    let gun = String::from_utf8(read_plain(&content.join(gun_folder), gun_file)?)
        .map_err(|_| format!("{GUN} is not text"))?;
    let made = report(&durations)? + &gun_rows(&gun)?;
    if !check {
        write_plain(folder, REPORT, made.as_bytes())?;
        return Ok(format!("{REPORT} written"));
    }
    if read_plain(folder, REPORT)? != made.as_bytes() {
        return Err(format!(
            "{REPORT} is not what this build makes of {DURATIONS} and {GUN}: run time_report without --check"
        ));
    }
    Ok(format!(
        "{REPORT} is what this build makes of {DURATIONS} and {GUN}"
    ))
}
