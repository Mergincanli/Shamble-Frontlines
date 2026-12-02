//! The judging itself: runs from logs, values from series, validity, checks, parts, bites and the verdict
//! (`marks/README.md` §3 to §6).

use crate::figures;
use crate::marks::{
    Against, BoundNumber, Combine, Cond, Kind, Mark, Marks, Measure, Moved, Part, Rule, Source,
    Stat, Threshold, Window,
};
use crate::practice;
use crate::ratio::Ratio;
use npt_log::{Header, Log, Phase};
use serde::Serialize;
use serde_json::Value;
use std::collections::BTreeMap;
use std::fmt;

/// A run: every log whose header has the same `run`.
pub struct Run<'a> {
    pub id: &'a str,
    pub set: &'a str,
    pub role: &'a str,
    pub bite: Option<&'a str>,
    pub logs: Vec<&'a Log>,
    /// The run-level header fields its logs disagree on.
    pub inconsistent: Vec<&'static str>,
}

impl<'a> Run<'a> {
    pub fn serves(&self, mark: &str) -> bool {
        self.logs
            .iter()
            .any(|l| l.header.marks.iter().any(|m| m == mark))
    }
}

/// Groups logs into runs, in run-id order.
pub fn runs(logs: &[Log]) -> Vec<Run<'_>> {
    let mut by_run: BTreeMap<&str, Vec<&Log>> = BTreeMap::new();
    for log in logs {
        by_run.entry(log.header.run.as_str()).or_default().push(log);
    }
    by_run
        .into_iter()
        .map(|(id, logs)| {
            let h = &logs[0].header;
            let mut inconsistent = Vec::new();
            for l in &logs[1..] {
                let o = &l.header;
                let fields = [
                    ("set", o.set == h.set),
                    ("role", o.role == h.role),
                    ("bite", o.bite == h.bite),
                    ("layer", o.layer == h.layer),
                    ("profile", o.profile == h.profile),
                    ("tick_hz", o.tick_hz == h.tick_hz),
                    ("scene", o.scene == h.scene),
                    ("date", o.date == h.date),
                ];
                for (name, same) in fields {
                    if !same && !inconsistent.contains(&name) {
                        inconsistent.push(name);
                    }
                }
            }
            Run {
                id,
                set: &h.set,
                role: &h.role,
                bite: h.bite.as_deref(),
                logs,
                inconsistent,
            }
        })
        .collect()
}

/// Why a value could not be had: a gap in the record (the run is invalid), code not built yet (NOT-RUN), or a
/// comparison that compared nothing (its check fails: README §2.3).
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) enum Missing {
    Gap(String),
    NotBuilt(String),
    Empty(String),
    /// A figure that fails with no number to show (`figures::Lack::Fail`): its check fails, its reason printed.
    Fail(String),
}

fn header_value(h: &Header, key: &str) -> Option<Value> {
    Some(match key {
        "layer" => Value::from(h.layer.as_str()),
        "profile" => Value::from(h.profile.as_str()),
        "role" => Value::from(h.role.as_str()),
        "scene" => Value::from(h.scene.as_str()),
        "process" => Value::from(h.process.as_str()),
        "tick_hz" => Value::from(h.tick_hz),
        "clients" => Value::from(h.clients),
        "machine.name" => Value::from(h.machine.name.as_str()),
        "machine.role" => Value::from(h.machine.role.as_str()),
        "machine.arch" => Value::from(h.machine.arch.as_str()),
        other => {
            return other
                .strip_prefix("params.")
                .and_then(|p| h.params.get(p).cloned());
        }
    })
}

fn log_matches(log: &Log, sel: &BTreeMap<String, Value>) -> bool {
    sel.iter()
        .all(|(k, v)| header_value(&log.header, k).as_ref() == Some(v))
}

/// A run matches if, for every key, one of its logs has that value.
fn run_matches(run: &Run<'_>, sel: &BTreeMap<String, Value>) -> bool {
    sel.iter().all(|(k, v)| {
        run.logs
            .iter()
            .any(|l| header_value(&l.header, k).as_ref() == Some(v))
    })
}

fn in_window(ph: Phase, w: Window) -> bool {
    match w {
        Window::All => true,
        Window::Measured => ph == Phase::Measured,
        Window::Warmup => ph == Phase::Warmup,
    }
}

fn source_text(s: &Source) -> String {
    match s {
        Source::TickV(n) => format!("tick.v.{n}"),
        Source::TickS(n) => format!("tick.s.{n}"),
        Source::SecondV(n) => format!("second.v.{n}"),
        Source::SecondS(n) => format!("second.s.{n}"),
        Source::Event { ev, field } => format!("event.{ev}.{field}"),
        Source::HeaderParam(n) => format!("header.params.{n}"),
    }
}

fn json_int(v: &Value) -> Option<i64> {
    match v {
        Value::Number(n) => n.as_i64(),
        Value::Bool(b) => Some(i64::from(*b)),
        _ => None,
    }
}

/// Every value of a series in a run's logs (those `from` picks), or a gap.
/// Every value of a series in a run's logs (those `from` picks), from the first `first` records of each log in the
/// window if given. An empty list is not an error here: `measure` decides what an empty series means.
fn collect(
    run: &Run<'_>,
    source: &Source,
    window: Window,
    first: Option<u64>,
    from: &BTreeMap<String, Value>,
) -> Result<Vec<i64>, String> {
    let logs: Vec<&Log> = run
        .logs
        .iter()
        .copied()
        .filter(|l| log_matches(l, from))
        .collect();
    if logs.is_empty() {
        return Err(format!(
            "run {}: no log matches from {}",
            run.id,
            serde_json::to_string(from).unwrap_or_default()
        ));
    }
    let take = first.map_or(usize::MAX, |n| usize::try_from(n).unwrap_or(usize::MAX));
    let mut out = Vec::new();
    for log in logs {
        match source {
            Source::TickV(n) => out.extend(
                log.ticks
                    .iter()
                    .filter(|t| in_window(t.ph, window))
                    .take(take)
                    .filter_map(|t| t.v.get(n).copied()),
            ),
            Source::TickS(n) => {
                for t in log
                    .ticks
                    .iter()
                    .filter(|t| in_window(t.ph, window))
                    .take(take)
                {
                    if let Some(s) = t.s.get(n) {
                        out.extend_from_slice(s);
                    }
                }
            }
            Source::SecondV(n) => out.extend(
                log.seconds
                    .iter()
                    .filter(|s| in_window(s.ph, window))
                    .take(take)
                    .filter_map(|s| s.v.get(n).copied()),
            ),
            Source::SecondS(n) => {
                for s in log
                    .seconds
                    .iter()
                    .filter(|s| in_window(s.ph, window))
                    .take(take)
                {
                    if let Some(v) = s.s.get(n) {
                        out.extend_from_slice(v);
                    }
                }
            }
            Source::Event { ev, field } => {
                for e in log
                    .events
                    .iter()
                    .filter(|e| &e.ev == ev && in_window(e.ph, window))
                    .take(take)
                {
                    match e.f.get(field).and_then(json_int) {
                        Some(v) => out.push(v),
                        None => {
                            return Err(format!(
                                "run {}: an {ev} event has no integer {field}",
                                run.id
                            ));
                        }
                    }
                }
            }
            Source::HeaderParam(n) => {
                if let Some(v) = log.header.params.get(n) {
                    match json_int(v) {
                        Some(i) => out.push(i),
                        None => {
                            return Err(format!("run {}: params.{n} is not an integer", run.id));
                        }
                    }
                }
            }
        }
    }
    Ok(out)
}

/// The same, for the validity rules: an empty series is a gap there.
fn collect_some(
    run: &Run<'_>,
    source: &Source,
    window: Window,
    from: &BTreeMap<String, Value>,
) -> Result<Vec<i64>, String> {
    let v = collect(run, source, window, None, from)?;
    if v.is_empty() {
        Err(format!(
            "run {}: no values for {}",
            run.id,
            source_text(source)
        ))
    } else {
        Ok(v)
    }
}

/// A run's `tick.v.work_ns` over its measured ticks (PM-0006-19's rule and figure pool them): a gap if it has none.
pub(crate) fn measured_work(run: &Run<'_>) -> Result<Vec<i64>, String> {
    let work = Source::TickV("work_ns".to_owned());
    collect_some(run, &work, Window::Measured, &BTreeMap::new())
}

/// The 1-based nearest rank of quantile `q` among `n` values: ⌈q × n⌉ (plan §6.1).
pub fn nearest_rank(n: usize, q: Ratio) -> usize {
    let n = n as i128;
    let rank = (q.num() * n + q.den() - 1) / q.den();
    rank.clamp(1, n.max(1)) as usize
}

fn meets(v: i64, c: Cond) -> bool {
    c.op.holds(Ratio::int(i128::from(v)), c.value)
}

/// A statistic of a non-empty list of values.
pub(crate) fn stat_of(stat: &Stat, cond: Option<Cond>, values: &[i64]) -> Ratio {
    let n = values.len() as i128;
    let sum = || values.iter().map(|v| i128::from(*v)).sum::<i128>();
    let count_meeting = |c: Cond| values.iter().filter(|v| meets(**v, c)).count() as i128;
    match stat {
        Stat::Count => Ratio::int(cond.map_or(n, count_meeting)),
        Stat::Sum => Ratio::int(sum()),
        Stat::Min => Ratio::int(values.iter().min().map_or(0, |v| i128::from(*v))),
        Stat::Max => Ratio::int(values.iter().max().map_or(0, |v| i128::from(*v))),
        Stat::Mean => Ratio::new(sum(), n.max(1)),
        Stat::Pct(q) => {
            let mut sorted = values.to_vec();
            sorted.sort_unstable();
            Ratio::int(i128::from(sorted[nearest_rank(sorted.len(), *q) - 1]))
        }
        Stat::Share => Ratio::new(cond.map_or(0, count_meeting), n.max(1)),
    }
}

/// A measure over one or more runs (more than one for a pooled check or a pooled reference). `parts` is what a
/// figure may read beside its run and set: the mark's kept parts' valid runs, or none.
fn measure(
    m: &Measure,
    runs: &[&Run<'_>],
    set: &[&Run<'_>],
    from: &BTreeMap<String, Value>,
    parts: &figures::Parts<'_, '_>,
) -> Result<Ratio, Missing> {
    match m {
        Measure::Series {
            source,
            stat,
            window,
            cond,
            first,
        } => {
            let mut values = Vec::new();
            for run in runs {
                values.extend(collect(run, source, *window, *first, from).map_err(Missing::Gap)?);
            }
            if values.is_empty() {
                // An event that never happened is a real 0 (the advisor's C2 ruling). Every tick and second record
                // carries its counters and flags, 0 included (SERIES.md), so an empty tick or second series, or any
                // other statistic of an empty series, is a gap in the record.
                return if matches!(stat, Stat::Count) && matches!(source, Source::Event { .. }) {
                    Ok(Ratio::int(0))
                } else {
                    let ids: Vec<&str> = runs.iter().map(|r| r.id).collect();
                    Err(Missing::Gap(format!(
                        "run {}: no values for {}",
                        ids.join("+"),
                        source_text(source)
                    )))
                };
            }
            Ok(stat_of(stat, *cond, &values))
        }
        Measure::Figure(name) => match runs {
            [run] => figures::compute(name, &figures::Inputs { run, set, parts }),
            _ => Err(Missing::NotBuilt(format!(
                "figure {name} cannot be pooled over runs"
            ))),
        },
    }
}

/// How one check came out.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Outcome {
    Pass,
    Fail,
    /// A gap in the record: the run is invalid.
    Gap,
    /// Not decidable yet (code not built, a reference run missing): NOT-RUN.
    Cannot,
    /// A comparison that compared nothing (a decoded or twin hash figure with 0 pairs): the run fails, as for `Fail`,
    /// but no bite is shown by it (a bite run that compared nothing did not test its bite: README §5).
    Empty,
}

impl Outcome {
    /// The check failed the run: a plain failure, or an empty comparison.
    pub fn fails(self) -> bool {
        matches!(self, Outcome::Fail | Outcome::Empty)
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct CheckOut {
    pub name: String,
    pub outcome: Outcome,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub value: Option<String>,
    pub needs: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub note: Option<String>,
    /// A setup check: its failure makes the run INVALID, and no bite is shown by it.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub setup: bool,
}

fn reference(
    m: &Measure,
    against: &Against,
    set: &[&Run<'_>],
    from: &BTreeMap<String, Value>,
) -> Result<Ratio, String> {
    let refs: Vec<&Run<'_>> = set
        .iter()
        .copied()
        .filter(|r| against.roles.iter().any(|role| role == r.role) && always_rules(r).is_empty())
        .collect();
    if refs.is_empty() {
        return Err(format!(
            "no valid run with role {} in the set",
            against.roles.join(" or ")
        ));
    }
    let as_text = |e: Missing| match e {
        Missing::Gap(s) | Missing::NotBuilt(s) | Missing::Empty(s) | Missing::Fail(s) => s,
    };
    // A reference is a series' statistic, never a figure (marks.rs refuses `against` on one): no parts to read.
    let none = figures::Parts::new();
    match against.combine {
        Combine::Pooled => measure(m, &refs, set, from, &none).map_err(as_text),
        Combine::Mean | Combine::Median => {
            let mut values = Vec::new();
            for r in &refs {
                values.push(measure(m, &[*r], set, from, &none).map_err(as_text)?);
            }
            values.sort();
            let n = values.len();
            Ok(if against.combine == Combine::Mean {
                values
                    .iter()
                    .fold(Ratio::int(0), |a, v| a + *v)
                    .div_int(n as i128)
            } else if n % 2 == 1 {
                values[n / 2]
            } else {
                (values[n / 2 - 1] + values[n / 2]).div_int(2)
            })
        }
    }
}

/// The ws-practice rule's tolerance for a check's parts (the mark's rule, else its first part's).
fn practice_tolerance(mark: &Mark, check: &crate::marks::Check) -> Option<Ratio> {
    let tolerance = |r: &Rule| match r {
        Rule::WsPractice { tolerance, .. } => Some(*tolerance),
        _ => None,
    };
    mark.validity.iter().find_map(tolerance).or_else(|| {
        mark.parts
            .iter()
            .filter(|p| check.parts.contains(&p.name))
            .flat_map(|p| &p.validity)
            .find_map(tolerance)
    })
}

/// A `ws_bound` check with the numbers in force: the bound's number times the practice run's factor, rounded up to
/// the millisecond (README §2.3); k stays. The ws-practice rule has already held, so a lookup failing here is a gap.
fn in_force(
    check: &crate::marks::Check,
    n: BoundNumber,
    run: &Run<'_>,
    ctx: &Ctx<'_>,
) -> Result<(crate::marks::Check, String), String> {
    let tolerance = practice_tolerance(ctx.mark, check)
        .ok_or_else(|| format!("{} holds no ws-practice rule", ctx.mark.id))?;
    let p = practice::find(run, ctx.all, ctx.mark, tolerance)?;
    let mut moved = check.clone();
    match (n, &mut moved.measure) {
        (BoundNumber::Y, Measure::Series { cond: Some(c), .. }) => c.value = p.moved(n),
        _ => moved.threshold = Threshold::Value(p.moved(n)),
    }
    moved.ws_bound = None;
    Ok((moved, p.describe(n)))
}

/// NPT-L2-ONEWAY (README §2.3): the bound in force of a one-way delay check on the real network, with the base it
/// was taken net of. On L2 the model adds (the profile's round trip − the path's base round trip) ÷ 2 each way and
/// the probe stamps only that added part, so a log on layer `L2` that carries the series is read against the written
/// bound minus half its `params.base_rtt_ns`, exact. `None` for every other check and for a run with no such log
/// (L1 is the model itself: never net). Gaps: such a log without the param, a param that is not a whole number of
/// ns at 0 or above, logs that disagree on it, and half a base above the written bound (the bound in force would be
/// below 0 ns).
fn one_way_bound(
    check: &crate::marks::Check,
    runs: &[&Run<'_>],
) -> Result<Option<(Ratio, i64)>, String> {
    let (Some(series), Threshold::Value(written)) =
        (check.measure.one_way_place(), &check.threshold)
    else {
        return Ok(None);
    };
    let mut base: Option<i64> = None;
    for run in runs {
        let logs = run.logs.iter().filter(|l| log_matches(l, &check.from));
        let stamps = |l: &&&Log| l.seconds.iter().any(|s| s.s.contains_key(series));
        for log in logs.filter(stamps).filter(|l| l.header.layer == "L2") {
            let of = format!(
                "run {}: the {} log on {}",
                run.id, log.header.process, log.header.machine.name
            );
            let Some(param) = log.header.params.get("base_rtt_ns") else {
                return Err(format!(
                    "{of} has no params.base_rtt_ns: on L2 a one-way delay check reads net of half the leg's base \
                     round trip"
                ));
            };
            let Some(ns) = param.as_i64().filter(|ns| *ns >= 0) else {
                return Err(format!(
                    "{of}: params.base_rtt_ns is {param}, not a whole number of ns at 0 or above"
                ));
            };
            if base.replace(ns).is_some_and(|other| other != ns) {
                return Err(format!(
                    "{of}: the logs a one-way delay check reads disagree on params.base_rtt_ns"
                ));
            }
        }
    }
    let Some(base) = base else {
        return Ok(None);
    };
    let net = *written - Ratio::new(i128::from(base), 2);
    if net < Ratio::int(0) {
        return Err(format!(
            "half the base round trip ({base} ns) is above the written bound {written}: the bound in force would \
             be below 0 ns"
        ));
    }
    Ok(Some((net, base)))
}

fn eval_check(
    check: &crate::marks::Check,
    runs: &[&Run<'_>],
    set: &[&Run<'_>],
    ctx: &Ctx<'_>,
) -> CheckOut {
    if let (Some(n), [run]) = (check.ws_bound, runs) {
        return match in_force(check, n, run, ctx) {
            Ok((moved, how)) => {
                let mut o = eval_check(&moved, runs, set, ctx);
                o.name = check.name.clone();
                o.needs = format!("{} ({how})", o.needs);
                o
            }
            Err(why) => CheckOut {
                name: check.name.clone(),
                outcome: Outcome::Gap,
                value: None,
                needs: String::new(),
                note: Some(format!("ws-practice: {why}")),
                setup: check.setup,
            },
        };
    }
    let (op, needs_text) = (check.op, |t: &str| format!("{} {t}", check.op.text()));
    let out = |outcome, value: Option<Ratio>, needs: String, note: Option<String>| CheckOut {
        name: check.name.clone(),
        outcome,
        value: value.map(|v| v.to_string()),
        needs,
        note,
        setup: check.setup,
    };
    let net = match one_way_bound(check, runs) {
        Ok(net) => net,
        Err(why) => return out(Outcome::Gap, None, String::new(), Some(why)),
    };
    let value = match measure(&check.measure, runs, set, &check.from, ctx.parts) {
        Ok(v) => v,
        Err(Missing::Gap(why)) => return out(Outcome::Gap, None, String::new(), Some(why)),
        Err(Missing::NotBuilt(why)) => return out(Outcome::Cannot, None, String::new(), Some(why)),
        Err(Missing::Fail(why)) => {
            let needs = match &check.threshold {
                Threshold::Value(t) => needs_text(&t.to_string()),
                Threshold::Against { .. } => String::new(),
            };
            return out(Outcome::Fail, None, needs, Some(why));
        }
        Err(Missing::Empty(why)) => {
            let needs = match &check.threshold {
                Threshold::Value(t) => needs_text(&format!("{t} over at least 1 compared")),
                Threshold::Against { .. } => String::new(),
            };
            return out(Outcome::Empty, None, needs, Some(why));
        }
    };
    match &check.threshold {
        Threshold::Value(t) => {
            // A one-way delay check on L2 reads its bound net of half the base; every other check as written.
            let (bound, needs) = match net {
                None => (*t, t.to_string()),
                Some((net, base)) => {
                    let how = format!("the written {t} less half the base round trip {base}");
                    (net, format!("{net} ({how})"))
                }
            };
            let pass = op.holds(value, bound);
            out(
                if pass { Outcome::Pass } else { Outcome::Fail },
                Some(value),
                needs_text(&needs),
                None,
            )
        }
        Threshold::Against { factor, against } => {
            match reference(&check.measure, against, set, &check.from) {
                Ok(r) => {
                    let t = *factor * r;
                    let pass = op.holds(value, t);
                    out(
                        if pass { Outcome::Pass } else { Outcome::Fail },
                        Some(value),
                        needs_text(&format!(
                            "{factor} x {r} ({}, {:?})",
                            against.roles.join("+"),
                            against.combine
                        )),
                        None,
                    )
                }
                Err(why) => out(Outcome::Cannot, Some(value), String::new(), Some(why)),
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Validity (README §4).

fn field_bool(f: &BTreeMap<String, Value>, name: &str) -> Option<bool> {
    f.get(name).and_then(Value::as_bool)
}

/// The rules that hold for every run: consistent headers, complete logs, the roster, capabilities, and the build
/// (the advisor's C4): a measured build never names a bite, and a bite never runs without the bites build.
pub(crate) fn always_rules(run: &Run<'_>) -> Vec<String> {
    every_run_rules(run, &["bite", "twin"])
}

/// [`always_rules`] with the roles that may name a bite given. Only `figures::twin_of` passes another list: a bite
/// run's logging-off twin runs the same bite on the same build (PM-0006-20's planted-format bite).
pub(crate) fn every_run_rules(run: &Run<'_>, may_name_a_bite: &[&str]) -> Vec<String> {
    let mut why = Vec::new();
    if !run.inconsistent.is_empty() {
        why.push(format!(
            "the run's logs disagree on {}",
            run.inconsistent.join(", ")
        ));
    }
    let bites_build = run
        .logs
        .iter()
        .any(|l| l.header.build.features.iter().any(|f| f == "bites"));
    match run.bite {
        Some(id) => {
            if !may_name_a_bite.contains(&run.role) {
                why.push(format!(
                    "build: a {} run names the bite {id}; only a bite run or a bite run's twin may",
                    run.role
                ));
            }
            if !bites_build {
                why.push(format!(
                    "build: the run names the bite {id}, but none of its logs comes from a bites build"
                ));
            }
        }
        None => {
            if bites_build {
                why.push(format!(
                    "build: a {} run names no bite, but a log of it comes from a bites build (measured builds never \
                     contain the bites)",
                    run.role
                ));
            }
        }
    }
    for log in &run.logs {
        let h = &log.header;
        let killed = h.params.get("killed") == Some(&Value::Bool(true));
        if log.footer.is_none() && !killed {
            why.push(format!(
                "complete: the {} log on {} has no footer (cut short)",
                h.process, h.machine.name
            ));
        }
        for e in &log.events {
            match e.ev.as_str() {
                "admit" => match field_bool(&e.f, "in_roster") {
                    Some(true) => {}
                    Some(false) => why.push(format!(
                        "roster: session {} was admitted outside the roster",
                        e.f.get("session").map(Value::to_string).unwrap_or_default()
                    )),
                    None => why.push("roster: an admit event without in_roster".to_owned()),
                },
                "control" => {
                    let applied = field_bool(&e.f, "applied").unwrap_or(false);
                    match e.f.get("source").and_then(Value::as_str) {
                        Some("session") => {
                            let cap = field_bool(&e.f, "cap_valid").unwrap_or(false);
                            let rostered = field_bool(&e.f, "rostered").unwrap_or(false);
                            if applied && !cap {
                                why.push("capability: a session control was applied without a valid capability".to_owned());
                            } else if rostered && !cap {
                                why.push("capability: a rostered session sent a control without a valid capability (a bug in our code)".to_owned());
                            }
                        }
                        Some("socket") => {
                            if applied && !field_bool(&e.f, "peer_ok").unwrap_or(false) {
                                why.push("capability: a socket control was applied from an unchecked peer".to_owned());
                            }
                        }
                        _ => {
                            why.push("capability: a control event with no known source".to_owned())
                        }
                    }
                }
                _ => {}
            }
        }
    }
    why
}

fn sel(pairs: &[(&str, &str)]) -> BTreeMap<String, Value> {
    pairs
        .iter()
        .map(|(k, v)| ((*k).to_owned(), Value::from(*v)))
        .collect()
}

fn lg_cpu(run: &Run<'_>, why: &mut Vec<String>) {
    let lg: Vec<&Log> = run
        .logs
        .iter()
        .copied()
        .filter(|l| l.header.machine.role == "LG")
        .collect();
    if lg.is_empty() {
        why.push("lg-80: no LG log in the run".to_owned());
        return;
    }
    for log in lg {
        let seconds: Vec<_> = log
            .seconds
            .iter()
            .filter(|s| s.ph == Phase::Measured)
            .collect();
        if seconds.is_empty() {
            why.push(format!(
                "lg-80: {} has no measured seconds",
                log.header.machine.name
            ));
        }
        for s in seconds {
            match s.v.get("cpu_permille") {
                Some(c) if *c < 800 => {}
                Some(c) => {
                    why.push(format!(
                        "lg-80: {} at {c} permille CPU in second {}",
                        log.header.machine.name, s.sec
                    ));
                    break;
                }
                None => {
                    why.push(format!(
                        "lg-80: {} second {} has no cpu_permille",
                        log.header.machine.name, s.sec
                    ));
                    break;
                }
            }
        }
    }
}

/// `all-ran` (README §4; PM-0001-30): the room refused no command, and every command of the recording reached it.
/// Read from the run's one log whose tick records carry the room's command counts, over every tick record of any
/// phase (a replay's first commands are accepted during the warm-up): `cmd_refused_count` sums to 0, and
/// `cmd_accepted_count` plus `late_count` sums to the header's `params.recording_commands_count`. Late commands are
/// `late-zero`'s alone. A missing name or count, or the counts in two logs, is a reason of its own, never a sum.
fn all_ran(run: &Run<'_>) -> Result<(), String> {
    const NAMES: [&str; 3] = ["cmd_refused_count", "cmd_accepted_count", "late_count"];
    let counted = |l: &&&Log| {
        l.ticks
            .iter()
            .any(|t| NAMES[..2].iter().any(|n| t.v.contains_key(*n)))
    };
    let logs: Vec<&&Log> = run.logs.iter().filter(counted).collect();
    let [log] = logs[..] else {
        return Err(format!(
            "{} logs of the run carry tick.v.cmd_refused_count or tick.v.cmd_accepted_count; the rule reads one",
            logs.len()
        ));
    };
    let mut sums = [0i128; 3];
    for t in &log.ticks {
        for (sum, name) in sums.iter_mut().zip(NAMES) {
            let Some(x) = t.v.get(name) else {
                return Err(format!("tick {} has no tick.v.{name}", t.t));
            };
            *sum += i128::from(*x);
        }
    }
    let [refused, accepted, late] = sums;
    let count = match log.header.params.get("recording_commands_count") {
        None => return Err("the log's header has no params.recording_commands_count".to_owned()),
        Some(p) => p.as_i64().filter(|n| *n >= 1).ok_or(format!(
            "params.recording_commands_count is {p}, not a whole number of 1 or more"
        ))?,
    };
    if refused != 0 {
        return Err(format!("{refused} commands refused"));
    }
    if accepted + late != i128::from(count) {
        return Err(format!(
            "{} of the recording's {count} commands reached the room ({accepted} accepted, {late} late)",
            accepted + late
        ));
    }
    Ok(())
}

fn p99_work(run: &Run<'_>) -> Result<Ratio, String> {
    let v = collect_some(
        run,
        &Source::TickV("work_ns".to_owned()),
        Window::Measured,
        &BTreeMap::new(),
    )?;
    Ok(stat_of(&Stat::Pct(Ratio::new(99, 100)), None, &v))
}

fn rule(
    rule: &Rule,
    run: &Run<'_>,
    set: &[&Run<'_>],
    ctx: &Ctx<'_>,
    why: &mut Vec<String>,
    undecided: &mut Vec<String>,
) {
    match rule {
        Rule::VS => {
            let mut starts = 0;
            let mut ends = 0;
            for e in run
                .logs
                .iter()
                .flat_map(|l| &l.events)
                .filter(|e| e.ev == "affinity")
            {
                match e.f.get("when").and_then(Value::as_str) {
                    Some("start") => starts += 1,
                    Some("end") => ends += 1,
                    _ => {}
                }
                let alone = field_bool(&e.f, "alone") == Some(true);
                let sibling = field_bool(&e.f, "sibling_free") == Some(true);
                if !alone || !sibling {
                    why.push("V-S: the tick thread was not alone on its vCPU, or its sibling was not free (PM-0001-1)".to_owned());
                }
            }
            if starts == 0 || ends == 0 {
                why.push("V-S: no affinity record at the run's start and end".to_owned());
            }
            match collect_some(
                run,
                &Source::SecondV("steal_permille".to_owned()),
                Window::Measured,
                &sel(&[("machine.role", "RS")]),
            ) {
                Ok(v) => {
                    let mean = stat_of(&Stat::Mean, None, &v);
                    if mean > Ratio::int(10) {
                        why.push(format!(
                            "V-S: RS's steal averaged {mean} permille, over 10 (1 %)"
                        ));
                    }
                }
                Err(e) => why.push(format!("V-S: no steal record ({e})")),
            }
            let hz = i128::from(run.logs[0].header.tick_hz);
            let lg: Vec<&Log> = run
                .logs
                .iter()
                .copied()
                .filter(|l| l.header.machine.role == "LG")
                .collect();
            if lg.is_empty() {
                why.push("V-S: no LG log in the run".to_owned());
            }
            for log in lg {
                let mut totals: Vec<i128> = Vec::new();
                let mut seconds: i128 = 0;
                for s in log.seconds.iter().filter(|s| s.ph == Phase::Measured) {
                    let Some(counts) = s.s.get("inputs_count") else {
                        why.push(format!(
                            "V-S: {} second {} has no inputs_count",
                            log.header.machine.name, s.sec
                        ));
                        break;
                    };
                    if totals.is_empty() {
                        totals = vec![0; counts.len()];
                    }
                    if counts.len() != totals.len() {
                        why.push(format!(
                            "V-S: {} changes its client count in second {}",
                            log.header.machine.name, s.sec
                        ));
                        break;
                    }
                    for (t, c) in totals.iter_mut().zip(counts) {
                        *t += i128::from(*c);
                    }
                    seconds += 1;
                }
                let want = seconds * hz;
                for (i, t) in totals.iter().enumerate() {
                    if (t - want).abs() * 100 > want {
                        why.push(format!(
                            "V-S: client {i} on {} sent {t} inputs in {seconds} s, not {want} within 1 %",
                            log.header.machine.name
                        ));
                    }
                }
            }
            lg_cpu(run, why);
        }
        Rule::Density => {
            let mut p99s = Vec::new();
            for role in ["bracket-first", "bracket-last"] {
                match set.iter().find(|r| r.role == role) {
                    Some(r) => match p99_work(r) {
                        Ok(p) => p99s.push(p),
                        Err(e) => why.push(format!(
                            "PM-0006-13: the {role} run has no tick record ({e})"
                        )),
                    },
                    None => why.push(format!("PM-0006-13: no {role} run in the set")),
                }
            }
            if let [a, b] = p99s.as_slice() {
                let (lo, hi) = if a <= b { (*a, *b) } else { (*b, *a) };
                if hi > lo * Ratio::new(105, 100) {
                    why.push(format!("PM-0006-13: the bracket runs' p99s ({lo} and {hi} ns) differ by more than 5 %"));
                }
            }
            lg_cpu(run, why);
        }
        Rule::Lg80 => lg_cpu(run, why),
        Rule::Padding => {
            let mut any = false;
            for log in &run.logs {
                let measured: Vec<_> = log
                    .ticks
                    .iter()
                    .filter(|t| t.ph == Phase::Measured)
                    .collect();
                if !measured.iter().any(|t| t.v.contains_key("padded_step_ns")) {
                    continue;
                }
                any = true;
                let Some(target) = log
                    .header
                    .params
                    .get("padding_target_ns")
                    .and_then(json_int)
                else {
                    why.push("padding: no params.padding_target_ns in the header".to_owned());
                    continue;
                };
                let mut short = 0_u64;
                let mut first = None;
                for t in &measured {
                    match t.v.get("padded_step_ns") {
                        Some(p) if *p >= target => {}
                        Some(p) => {
                            short += 1;
                            first.get_or_insert((t.t, *p));
                        }
                        None => {
                            why.push(format!("padding: tick {} has no padded step", t.t));
                            break;
                        }
                    }
                }
                if let Some((tick, p)) = first {
                    why.push(format!(
                        "padding: {short} measured ticks fell short of {target} ns (first: tick {tick} at {p} ns)"
                    ));
                }
            }
            if !any {
                why.push("padding: no padded step recorded".to_owned());
            }
        }
        Rule::LateZero => match collect_some(
            run,
            &Source::TickV("late_count".to_owned()),
            Window::Measured,
            &BTreeMap::new(),
        ) {
            Ok(v) => {
                let late: i128 = v.iter().map(|x| i128::from(*x)).sum();
                if late != 0 {
                    why.push(format!("late-zero: {late} commands ran late"));
                }
            }
            Err(e) => why.push(format!("late-zero: no late counter ({e})")),
        },
        Rule::AllRan => {
            if let Err(e) = all_ran(run) {
                why.push(format!("all-ran: {e}"));
            }
        }
        Rule::Reorder => {
            let from_header = run.logs.iter().any(|l| {
                l.header
                    .params
                    .get("reorder_permille")
                    .and_then(json_int)
                    .is_some_and(|v| v > 0)
            });
            let from_events = run.logs.iter().flat_map(|l| &l.events).any(|e| {
                e.ev == "reorder"
                    && e.f
                        .get("permille")
                        .and_then(json_int)
                        .is_some_and(|v| v > 0)
            });
            if !from_header && !from_events {
                why.push("reorder: no reorder share above 0 recorded".to_owned());
            }
        }
        Rule::CleanRef => {
            let clean: Vec<&Run<'_>> = set.iter().copied().filter(|r| r.role == "clean").collect();
            if clean.len() < 3 {
                why.push(format!(
                    "clean-ref: {} clean runs in the set, not 3",
                    clean.len()
                ));
                return;
            }
            let mut p99s = Vec::new();
            for r in &clean {
                match p99_work(r) {
                    Ok(p) => p99s.push(p),
                    Err(e) => {
                        why.push(format!(
                            "clean-ref: clean run {} has no tick record ({e})",
                            r.id
                        ));
                        return;
                    }
                }
            }
            p99s.sort();
            let n = p99s.len();
            let median = if n % 2 == 1 {
                p99s[n / 2]
            } else {
                (p99s[n / 2 - 1] + p99s[n / 2]).div_int(2)
            };
            for p in &p99s {
                if (*p - median).abs() > median * Ratio::new(25, 1000) {
                    why.push(format!("clean-ref: a clean run's p99 ({p} ns) is more than 2.5 % from their median ({median} ns)"));
                }
            }
        }
        Rule::LoggingOff => {
            // PM-0006-19's own rule: each "off" run's p99 within 1 % of the "off" runs' pooled p99.
            let off: Vec<&Run<'_>> = set
                .iter()
                .copied()
                .filter(|r| r.role == "logging-off")
                .collect();
            if off.is_empty() {
                why.push("PM-0006-19: no logging-off run in the set".to_owned());
                return;
            }
            let p99 = Stat::Pct(Ratio::new(99, 100));
            let mut pooled = Vec::new();
            let mut each = Vec::new();
            for r in &off {
                // An "off" run holds the rules every run holds, as any run another is compared with.
                let broken = always_rules(r);
                if !broken.is_empty() {
                    why.push(format!(
                        "PM-0006-19: logging-off run {} is invalid: {}",
                        r.id,
                        broken.join("; ")
                    ));
                    return;
                }
                match measured_work(r) {
                    Ok(v) => {
                        each.push((r.id, stat_of(&p99, None, &v)));
                        pooled.extend(v);
                    }
                    Err(e) => {
                        why.push(format!("PM-0006-19: {e}"));
                        return;
                    }
                }
            }
            let p = stat_of(&p99, None, &pooled);
            for (id, q) in each {
                if (q - p).abs() > p * Ratio::new(1, 100) {
                    why.push(format!(
                        "PM-0006-19: logging-off run {id}'s p99 ({q} ns) is more than 1 % from the pooled off p99 ({p} ns)"
                    ));
                }
            }
        }
        Rule::Pre(id) => {
            // The run must pass the precondition mark's checks that apply to it (the advisor's B8 ruling).
            let Some(pre) = ctx.marks.marks.iter().find(|m| &m.id == id) else {
                why.push(format!("pre:{id}: not in marks.json"));
                return;
            };
            // The loader refuses a precondition with a moved part or check (README §2.6), so none is met here.
            let matched = matched_parts(pre, run);
            let checks: Vec<&crate::marks::Check> = pre
                .checks
                .iter()
                .filter(|c| {
                    if matched.is_empty() {
                        c.parts.is_empty()
                    } else {
                        matched.iter().any(|p| applies(c, &p.name))
                    }
                })
                .collect();
            if checks.is_empty() {
                undecided.push(format!("pre:{id}: none of its checks applies to this run"));
                return;
            }
            // The parts in reach are the judged mark's, not the precondition's: its checks read none.
            let none = figures::Parts::new();
            let pre_ctx = Ctx {
                parts: &none,
                ..*ctx
            };
            for c in checks {
                let o = eval_check(c, &[run], set, &pre_ctx);
                let note = o.note.clone().unwrap_or_default();
                match o.outcome {
                    Outcome::Pass => {}
                    Outcome::Fail => why.push(format!(
                        "pre:{id}: {} = {}, needs {}",
                        c.name,
                        o.value.as_deref().unwrap_or("?"),
                        o.needs
                    )),
                    Outcome::Empty => why.push(format!("pre:{id}: {}: {note}", c.name)),
                    Outcome::Gap => why.push(format!("pre:{id}: a gap in the record: {note}")),
                    Outcome::Cannot => undecided.push(format!("pre:{id}: {note}")),
                }
            }
        }
        Rule::WsPractice { tolerance, .. } => {
            if let Err(e) = practice::find(run, ctx.all, ctx.mark, *tolerance) {
                why.push(format!("ws-practice: {e}"));
            }
        }
    }
}

/// What the validity rules found: why the run is invalid, and what cannot be decided yet (NOT-RUN).
#[derive(Debug, Default)]
struct Validity {
    invalid: Vec<String>,
    undecided: Vec<String>,
}

/// The four rules that hold for every run, then each named rule.
fn validity<'r>(
    run: &Run<'_>,
    rules: impl IntoIterator<Item = &'r Rule>,
    set: &[&Run<'_>],
    ctx: &Ctx<'_>,
) -> Validity {
    let mut v = Validity {
        invalid: always_rules(run),
        undecided: Vec::new(),
    };
    for r in rules {
        rule(r, run, set, ctx, &mut v.invalid, &mut v.undecided);
    }
    v
}

/// What every judgement may consult: the whole marks file (for preconditions), the mark being judged (whose practice
/// run the ws-practice rule looks for), and every run the judge reads (where that practice run may be, in any set).
#[derive(Clone, Copy)]
pub(crate) struct Ctx<'m> {
    marks: &'m Marks,
    mark: &'m Mark,
    all: &'m [Run<'m>],
    /// The valid runs of the mark's kept parts, for the figures that read across parts (`figures::Inputs`); empty
    /// until `judge_mark`'s first pass has found them, and while a precondition's checks are judged.
    parts: &'m figures::Parts<'m, 'm>,
}

/// The parts of a mark whose `select` a run matches, its role aside.
fn matched_parts<'m>(mark: &'m Mark, run: &Run<'_>) -> Vec<&'m Part> {
    mark.parts
        .iter()
        .filter(|p| {
            let mut s = p.select.clone();
            s.remove("role");
            run_matches(run, &s)
        })
        .collect()
}

// ---------------------------------------------------------------------------------------------------------------
// Parts, bites and the verdict.

/// The verdicts of plan §6.1.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub enum VerdictKind {
    #[serde(rename = "PASS")]
    Pass,
    #[serde(rename = "FAIL")]
    Fail,
    #[serde(rename = "INVALID")]
    Invalid,
    #[serde(rename = "STAND-IN")]
    StandIn,
    #[serde(rename = "REPORTED")]
    Reported,
    #[serde(rename = "NOT-RUN")]
    NotRun,
    /// The mark, or a part, check or bite of it, left this test (README §2.6): never PASS, REPORTED or STAND-IN.
    #[serde(rename = "MOVED")]
    Moved,
}

impl fmt::Display for VerdictKind {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            VerdictKind::Pass => "PASS",
            VerdictKind::Fail => "FAIL",
            VerdictKind::Invalid => "INVALID",
            VerdictKind::StandIn => "STAND-IN",
            VerdictKind::Reported => "REPORTED",
            VerdictKind::NotRun => "NOT-RUN",
            VerdictKind::Moved => "MOVED",
        })
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct RunOut {
    pub run: String,
    /// The run counts: it held its validity rules and setup checks, and has no gap unless a check failed.
    pub valid: bool,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub invalid_why: Vec<String>,
    /// Gaps in the record of a run that failed anyway: listed beside the failure, never hiding it.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub gaps: Vec<String>,
    /// What cannot be decided yet (a precondition's figure not built, ...): the part is NOT-RUN.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub undecided: Vec<String>,
    pub checks: Vec<CheckOut>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PartOut {
    pub name: String,
    pub verdict: VerdictKind,
    pub why: Vec<String>,
    pub runs: Vec<RunOut>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub pooled: Vec<CheckOut>,
    /// Where the part went, when it left this test: its verdict is MOVED and it holds no runs.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub moved: Option<Moved>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum BiteStatus {
    /// It failed the mark, as it must.
    Shown,
    /// It passed every check: the check cannot be shown to work.
    Missed,
    Invalid,
    NotRun,
    Undecided,
    /// It left this test: never evaluated, run or not.
    Moved,
}

#[derive(Debug, Clone, Serialize)]
pub struct BiteOut {
    pub id: String,
    pub status: BiteStatus,
    pub runs: Vec<RunOut>,
    /// Where the bite went, when it left this test.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub moved: Option<Moved>,
}

/// A check that left this test, by name, with where it went.
#[derive(Debug, Clone, Serialize)]
pub struct MovedCheck {
    pub name: String,
    pub moved: Moved,
}

#[derive(Debug, Clone, Serialize)]
pub struct ReportOut {
    pub name: String,
    pub part: String,
    pub run: String,
    pub value: String,
}

/// One mark's verdict, with everything that led to it.
#[derive(Debug, Clone, Serialize)]
pub struct Verdict {
    pub mark: String,
    pub title: String,
    pub verdict: VerdictKind,
    pub why: Vec<String>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub parts: Vec<PartOut>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub bites: Vec<BiteOut>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub report: Vec<ReportOut>,
    /// Where the whole mark went, when it left this test.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub moved: Option<Moved>,
    /// The mark's checks that left this test: skipped wherever checks are chosen.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub moved_checks: Vec<MovedCheck>,
}

/// A check counts for a part when it is kept (not moved: README §2.6) and names that part, or names none.
fn applies(check: &crate::marks::Check, part: &str) -> bool {
    check.moved.is_none() && (check.parts.is_empty() || check.parts.iter().any(|p| p == part))
}

fn part_select(part: &Part) -> BTreeMap<String, Value> {
    let mut s = part.select.clone();
    s.entry("role".to_owned())
        .or_insert_with(|| Value::from("measured"));
    s
}

fn set_of<'r, 'a>(all: &'r [Run<'a>], set: &str) -> Vec<&'r Run<'a>> {
    all.iter().filter(|r| r.set == set).collect()
}

/// Judges one run against a list of checks; gaps make it invalid.
/// Judges one run (README §3, the advisor's C2 ruling): its validity rules first; then its setup checks, whose failure
/// or gap makes it INVALID; then its checks. Any failing check fails the run, with its gaps listed beside the failure;
/// with no failure, any gap makes it INVALID.
fn judge_run<'c>(
    run: &Run<'_>,
    all: &[Run<'_>],
    rules: &[&Rule],
    checks: impl Iterator<Item = &'c crate::marks::Check>,
    ctx: &Ctx<'_>,
) -> RunOut {
    let set = set_of(all, run.set);
    let v = validity(run, rules.iter().copied(), &set, ctx);
    let mut out = RunOut {
        run: run.id.to_owned(),
        valid: v.invalid.is_empty(),
        invalid_why: v.invalid,
        gaps: Vec::new(),
        undecided: v.undecided,
        checks: Vec::new(),
    };
    if !out.valid {
        return out;
    }
    let (setup, plain): (Vec<_>, Vec<_>) = checks.partition(|c| c.setup);
    for c in setup {
        let o = eval_check(c, &[run], &set, ctx);
        let note = o.note.clone().unwrap_or_default();
        match o.outcome {
            Outcome::Pass => {}
            Outcome::Fail => out.invalid_why.push(format!(
                "setup: {} = {}, needs {}",
                c.name,
                o.value.as_deref().unwrap_or("?"),
                o.needs
            )),
            Outcome::Gap | Outcome::Empty => {
                out.invalid_why.push(format!("setup: {}: {note}", c.name))
            }
            Outcome::Cannot => out.undecided.push(note),
        }
        out.checks.push(o);
    }
    if !out.invalid_why.is_empty() {
        out.valid = false;
        return out;
    }
    for c in plain {
        out.checks.push(eval_check(c, &[run], &set, ctx));
    }
    let gaps: Vec<String> = out
        .checks
        .iter()
        .filter(|c| c.outcome == Outcome::Gap)
        .map(|c| {
            format!(
                "a gap in the record: {}",
                c.note.clone().unwrap_or_default()
            )
        })
        .collect();
    if out.checks.iter().any(|c| c.outcome.fails()) {
        out.gaps = gaps;
    } else if !gaps.is_empty() {
        out.invalid_why = gaps;
        out.valid = false;
    }
    out
}

/// The rules a run of these parts is judged by: the mark's, then each part's (a part adds, never removes).
fn rules_of<'m>(mark: &'m Mark, parts: &[&'m Part]) -> Vec<&'m Rule> {
    let mut rules: Vec<&Rule> = mark.validity.iter().collect();
    for p in parts {
        for r in &p.validity {
            if !rules.contains(&r) {
                rules.push(r);
            }
        }
    }
    rules
}

fn fail_lines(part: &str, r: &RunOut, out: &mut Vec<String>) {
    for c in r.checks.iter().filter(|c| c.outcome.fails()) {
        if c.outcome == Outcome::Empty {
            out.push(format!(
                "{part}: run {}: {}: {}; an empty comparison fails (needs {})",
                r.run,
                c.name,
                c.note.as_deref().unwrap_or(""),
                c.needs
            ));
            continue;
        }
        // A figure that fails with no number (`Missing::Fail`) prints its reason in the value's place.
        if let (None, Some(why)) = (&c.value, &c.note) {
            out.push(format!(
                "{part}: run {}: {}: {why} (needs {})",
                r.run, c.name, c.needs
            ));
            continue;
        }
        out.push(format!(
            "{part}: run {}: {} = {}, needs {}",
            r.run,
            c.name,
            c.value.as_deref().unwrap_or("?"),
            c.needs
        ));
    }
}

fn eval_part(
    mark: &Mark,
    part: &Part,
    members: &[&Run<'_>],
    all: &[Run<'_>],
    ctx: &Ctx<'_>,
) -> PartOut {
    let rules = rules_of(mark, &[part]);
    let runs: Vec<RunOut> = members
        .iter()
        .map(|r| {
            judge_run(
                r,
                all,
                &rules,
                mark.checks
                    .iter()
                    .filter(|c| !c.pooled && applies(c, &part.name)),
                ctx,
            )
        })
        .collect();
    let valid_runs: Vec<&Run<'_>> = members
        .iter()
        .zip(&runs)
        .filter(|(_, o)| o.valid)
        .map(|(r, _)| *r)
        .collect();
    let mut pooled = Vec::new();
    if !valid_runs.is_empty() {
        let set = set_of(all, valid_runs[0].set);
        for c in mark
            .checks
            .iter()
            .filter(|c| c.pooled && applies(c, &part.name))
        {
            pooled.push(eval_check(c, &valid_runs, &set, ctx));
        }
    }
    let mut why = Vec::new();
    let failed = runs
        .iter()
        .any(|r| r.valid && r.checks.iter().any(|c| c.outcome.fails()))
        || pooled.iter().any(|c| c.outcome.fails());
    let invalid = runs.iter().any(|r| !r.valid) || pooled.iter().any(|c| c.outcome == Outcome::Gap);
    let cannot = runs.iter().any(|r| {
        r.valid
            && (!r.undecided.is_empty() || r.checks.iter().any(|c| c.outcome == Outcome::Cannot))
    }) || pooled.iter().any(|c| c.outcome == Outcome::Cannot);
    let verdict = if failed {
        for r in runs.iter().filter(|r| r.valid) {
            fail_lines(&part.name, r, &mut why);
            for g in &r.gaps {
                why.push(format!("{}: run {}: also {g}", part.name, r.run));
            }
        }
        for c in pooled.iter().filter(|c| c.outcome.fails()) {
            why.push(format!(
                "{}: pooled: {} = {}, needs {}",
                part.name,
                c.name,
                c.value.as_deref().unwrap_or("?"),
                c.needs
            ));
        }
        VerdictKind::Fail
    } else if invalid {
        for r in runs.iter().filter(|r| !r.valid) {
            for w in &r.invalid_why {
                why.push(format!("{}: run {}: {w}", part.name, r.run));
            }
        }
        for c in pooled.iter().filter(|c| c.outcome == Outcome::Gap) {
            why.push(format!(
                "{}: pooled {}: {}",
                part.name,
                c.name,
                c.note.clone().unwrap_or_default()
            ));
        }
        VerdictKind::Invalid
    } else if cannot {
        let notes = runs
            .iter()
            .flat_map(|r| &r.checks)
            .chain(&pooled)
            .filter(|c| c.outcome == Outcome::Cannot)
            .filter_map(|c| c.note.clone())
            .chain(runs.iter().flat_map(|r| r.undecided.iter().cloned()));
        for n in notes {
            let line = format!("{}: {n}", part.name);
            if !why.contains(&line) {
                why.push(line);
            }
        }
        VerdictKind::NotRun
    } else if (valid_runs.len() as u32) < part.min {
        why.push(format!(
            "{}: {} of {} valid runs",
            part.name,
            valid_runs.len(),
            part.min
        ));
        VerdictKind::NotRun
    } else {
        VerdictKind::Pass
    };
    PartOut {
        name: part.name.clone(),
        verdict,
        why,
        runs,
        pooled,
        moved: None,
    }
}

fn eval_bite(
    mark: &Mark,
    bite: &crate::marks::Bite,
    serving: &[&Run<'_>],
    all: &[Run<'_>],
    ctx: &Ctx<'_>,
) -> BiteOut {
    // A bite run that matches only moved parts is not a run of this test (README §5): it is left out, so it can
    // neither show the bite nor miss it. A run that matches no part at all stays, judged on the mark-wide checks.
    let kept_parts = |run: &Run<'_>| {
        let mut parts = matched_parts(mark, run);
        let none = parts.is_empty();
        parts.retain(|p| p.moved.is_none());
        (none || !parts.is_empty()).then_some(parts)
    };
    let bite_runs: Vec<(&Run<'_>, Vec<&Part>)> = serving
        .iter()
        .copied()
        .filter(|r| r.role == "bite" && r.bite == Some(bite.id.as_str()))
        .filter_map(|r| kept_parts(r).map(|kept| (r, kept)))
        .collect();
    if bite_runs.is_empty() {
        return BiteOut {
            id: bite.id.clone(),
            status: BiteStatus::NotRun,
            runs: vec![],
            moved: None,
        };
    }
    let mut outs = Vec::new();
    let mut statuses = Vec::new();
    for (run, matched) in bite_runs {
        // A bite run takes the validity of the kept parts it matches (the advisor's B7 ruling).
        let rules = rules_of(mark, &matched);
        if let Some(expected) = bite.rule.as_deref() {
            // An expect-invalid bite: shown only when its run is INVALID by that one rule and holds every other.
            let set = set_of(all, run.set);
            let mut others = Validity {
                invalid: always_rules(run),
                undecided: Vec::new(),
            };
            let mut by_rule = Vec::new();
            for r in &rules {
                if r.name() == expected {
                    rule(r, run, &set, ctx, &mut by_rule, &mut others.undecided);
                } else {
                    rule(
                        r,
                        run,
                        &set,
                        ctx,
                        &mut others.invalid,
                        &mut others.undecided,
                    );
                }
            }
            statuses.push(if !others.invalid.is_empty() {
                BiteStatus::Invalid
            } else if !others.undecided.is_empty() {
                BiteStatus::Undecided
            } else if by_rule.is_empty() {
                BiteStatus::Missed
            } else {
                BiteStatus::Shown
            });
            outs.push(RunOut {
                run: run.id.to_owned(),
                valid: by_rule.is_empty() && others.invalid.is_empty(),
                invalid_why: others.invalid.into_iter().chain(by_rule).collect(),
                gaps: Vec::new(),
                undecided: others.undecided,
                checks: Vec::new(),
            });
            continue;
        }
        let checks = mark.checks.iter().filter(|c| {
            if matched.is_empty() {
                c.moved.is_none() && c.parts.is_empty()
            } else {
                matched.iter().any(|p| applies(c, &p.name))
            }
        });
        let mut o = judge_run(run, all, &rules, checks, ctx);
        // Shown when a check fails on a run that held its validity rules and setup checks (C2: gaps aside). A bite
        // run whose only failure is an empty comparison compared nothing, so it did not test its bite: INVALID.
        if o.valid
            && !o.checks.iter().any(|c| c.outcome == Outcome::Fail)
            && o.checks.iter().any(|c| c.outcome == Outcome::Empty)
        {
            o.valid = false;
            for c in o.checks.iter().filter(|c| c.outcome == Outcome::Empty) {
                o.invalid_why.push(format!(
                    "{}: {}; an empty comparison shows no bite",
                    c.name,
                    c.note.as_deref().unwrap_or("")
                ));
            }
        }
        statuses.push(if !o.valid {
            BiteStatus::Invalid
        } else if o.checks.iter().any(|c| c.outcome == Outcome::Fail) {
            BiteStatus::Shown
        } else if !o.undecided.is_empty()
            || o.checks.iter().any(|c| c.outcome == Outcome::Cannot)
            || o.checks.iter().all(|c| c.setup)
        {
            BiteStatus::Undecided
        } else {
            BiteStatus::Missed
        });
        outs.push(o);
    }
    let status = [
        BiteStatus::Missed,
        BiteStatus::Invalid,
        BiteStatus::Undecided,
    ]
    .into_iter()
    .find(|s| statuses.contains(s))
    .unwrap_or(BiteStatus::Shown);
    BiteOut {
        id: bite.id.clone(),
        status,
        runs: outs,
        moved: None,
    }
}

fn report_values(
    mark: &Mark,
    parts: &[PartOut],
    members: &BTreeMap<String, Vec<&Run<'_>>>,
    all: &[Run<'_>],
    figure_parts: &figures::Parts<'_, '_>,
) -> Vec<ReportOut> {
    let text = |v: Result<Ratio, Missing>| match v {
        Ok(v) => v.to_string(),
        Err(
            Missing::Gap(why) | Missing::NotBuilt(why) | Missing::Empty(why) | Missing::Fail(why),
        ) => {
            format!("not available: {why}")
        }
    };
    let mut out = Vec::new();
    for part in parts {
        let Some(runs) = members.get(&part.name) else {
            continue;
        };
        let valid: Vec<&Run<'_>> = runs
            .iter()
            .zip(&part.runs)
            .filter(|(_, ro)| ro.valid)
            .map(|(r, _)| *r)
            .collect();
        if valid.is_empty() {
            continue;
        }
        let set = set_of(all, valid[0].set);
        for r in mark
            .report
            .iter()
            .filter(|r| r.parts.is_empty() || r.parts.contains(&part.name))
        {
            if r.pooled {
                out.push(ReportOut {
                    name: r.name.clone(),
                    part: part.name.clone(),
                    run: format!("pooled over {} runs", valid.len()),
                    value: text(measure(&r.measure, &valid, &set, &r.from, figure_parts)),
                });
                continue;
            }
            for run in &valid {
                let mut value = text(measure(&r.measure, &[*run], &set, &r.from, figure_parts));
                // A figure whose row asks for its arithmetic shown prints it beside the value.
                if let Measure::Figure(name) = &r.measure {
                    let inputs = figures::Inputs {
                        run,
                        set: &set,
                        parts: figure_parts,
                    };
                    if let Some(detail) = figures::detail(name, &inputs) {
                        value = format!("{value} ({detail})");
                    }
                }
                out.push(ReportOut {
                    name: r.name.clone(),
                    part: part.name.clone(),
                    run: run.id.to_owned(),
                    value,
                });
            }
        }
    }
    out
}

fn judge_person(mark: &Mark, serving: &[&Run<'_>]) -> (VerdictKind, Vec<String>) {
    let mut why = Vec::new();
    let mut seen = 0;
    let mut failed = false;
    let mut invalid = false;
    for run in serving {
        let events: Vec<_> = run
            .logs
            .iter()
            .flat_map(|l| &l.events)
            .filter(|e| {
                e.ev == "person"
                    && e.f.get("mark").and_then(Value::as_str) == Some(mark.id.as_str())
            })
            .collect();
        if events.is_empty() {
            continue;
        }
        let rules = always_rules(run);
        if !rules.is_empty() {
            invalid = true;
            why.extend(rules.into_iter().map(|w| format!("run {}: {w}", run.id)));
            continue;
        }
        for e in events {
            seen += 1;
            let who = e.f.get("who").and_then(Value::as_str).unwrap_or("?");
            match e.f.get("verdict").and_then(Value::as_str) {
                Some("pass") => why.push(format!("run {}: {who}: pass", run.id)),
                Some("fail") => {
                    failed = true;
                    why.push(format!("run {}: {who}: fail", run.id));
                }
                other => {
                    invalid = true;
                    why.push(format!(
                        "run {}: {who}'s verdict {other:?} is not pass or fail",
                        run.id
                    ));
                }
            }
        }
    }
    let kind = if failed {
        VerdictKind::Fail
    } else if invalid {
        VerdictKind::Invalid
    } else if seen == 0 {
        why.push("no person record yet".to_owned());
        VerdictKind::NotRun
    } else {
        VerdictKind::Pass
    };
    (kind, why)
}

fn judge_mark(mark: &Mark, all: &[Run<'_>], ctx: &Ctx<'_>) -> Verdict {
    let serving: Vec<&Run<'_>> = all.iter().filter(|r| r.serves(&mark.id)).collect();
    let mut v = Verdict {
        mark: mark.id.clone(),
        title: mark.title.clone(),
        verdict: VerdictKind::NotRun,
        why: vec![],
        parts: vec![],
        bites: vec![],
        report: vec![],
        moved: mark.moved.clone(),
        moved_checks: mark
            .checks
            .iter()
            .filter_map(|c| {
                c.moved.clone().map(|moved| MovedCheck {
                    name: c.name.clone(),
                    moved,
                })
            })
            .collect(),
    };
    // A mark moved whole (README §2.6) is never judged, whatever its runs hold: a pass here would not be its pass.
    if let Some(m) = &mark.moved {
        v.verdict = VerdictKind::Moved;
        v.why.push(format!(
            "{}; {} run(s) here list it: counted, not judged",
            m.line(),
            serving.len()
        ));
        return v;
    }
    match mark.kind {
        Kind::Outside => {
            // Outside this test from the start: it left before any trim, so it reads MOVED like the marks that
            // left later.
            v.verdict = VerdictKind::Moved;
            v.why
                .push(format!("outside this change-set: {}", mark.notes));
            return v;
        }
        Kind::Person => {
            let (kind, why) = judge_person(mark, &serving);
            v.verdict = kind;
            v.why = why;
            return v;
        }
        Kind::Pass | Kind::Reported => {}
    }
    // A first pass, for the figures that read across parts or pool a part's runs: each kept part's valid runs,
    // those that hold their validity rules and its setup checks. Only for a mark that names a figure.
    let measures = mark.checks.iter().map(|c| &c.measure);
    let reports = mark.report.iter().map(|r| &r.measure);
    let reads_figures = measures
        .chain(reports)
        .any(|m| matches!(m, Measure::Figure(_)));
    let mut valid = figures::Parts::new();
    for part in mark
        .parts
        .iter()
        .filter(|p| reads_figures && p.moved.is_none())
    {
        let (rules, select) = (rules_of(mark, &[part]), part_select(part));
        let holds = |r: &&Run<'_>| {
            let set = set_of(all, r.set);
            let v = validity(r, rules.iter().copied(), &set, ctx);
            let setup = mark
                .checks
                .iter()
                .filter(|c| c.setup && applies(c, &part.name));
            v.invalid.is_empty()
                && v.undecided.is_empty()
                && setup
                    .map(|c| eval_check(c, &[*r], &set, ctx).outcome)
                    .all(|o| o == Outcome::Pass)
        };
        let members = serving.iter().copied().filter(|r| run_matches(r, &select));
        let min = usize::try_from(part.min).unwrap_or(usize::MAX);
        valid.insert(part.name.clone(), (min, members.filter(holds).collect()));
    }
    let ctx = &Ctx {
        parts: &valid,
        ..*ctx
    };
    let mut members: BTreeMap<String, Vec<&Run<'_>>> = BTreeMap::new();
    for part in &mark.parts {
        // A moved part is never judged: no run of it can pass, fail or hold the mark.
        if let Some(m) = &part.moved {
            v.parts.push(PartOut {
                name: part.name.clone(),
                verdict: VerdictKind::Moved,
                why: vec![format!("{}: {}", part.name, m.line())],
                runs: vec![],
                pooled: vec![],
                moved: Some(m.clone()),
            });
            continue;
        }
        let s = part_select(part);
        let m: Vec<&Run<'_>> = serving
            .iter()
            .copied()
            .filter(|r| run_matches(r, &s))
            .collect();
        v.parts.push(eval_part(mark, part, &m, all, ctx));
        members.insert(part.name.clone(), m);
    }
    v.bites = mark
        .bites
        .iter()
        .map(|b| match &b.moved {
            Some(m) => BiteOut {
                id: b.id.clone(),
                status: BiteStatus::Moved,
                runs: vec![],
                moved: Some(m.clone()),
            },
            None => eval_bite(mark, b, &serving, all, ctx),
        })
        .collect();
    let part_is = |k: VerdictKind| v.parts.iter().any(|p| p.verdict == k);
    let bite_is = |s: BiteStatus| v.bites.iter().any(|b| b.status == s);
    let mut why = Vec::new();
    // The order (README §3): what the kept parts and bites show comes first, so a kept failure, invalid run or
    // missing run is never hidden; then MOVED, so a mark with a moved piece never reads PASS, REPORTED or STAND-IN.
    let kind = if part_is(VerdictKind::Fail) || bite_is(BiteStatus::Missed) {
        VerdictKind::Fail
    } else if part_is(VerdictKind::Invalid) || bite_is(BiteStatus::Invalid) {
        VerdictKind::Invalid
    } else if part_is(VerdictKind::NotRun)
        || bite_is(BiteStatus::NotRun)
        || bite_is(BiteStatus::Undecided)
    {
        VerdictKind::NotRun
    } else if mark.any_moved() {
        // One line naming each moved piece and where it went: the summary line prints the first reason.
        let pieces: Vec<String> = v
            .parts
            .iter()
            .filter_map(|p| Some(format!("part {:?} to {}", p.name, p.moved.as_ref()?.to)))
            .chain(
                v.moved_checks
                    .iter()
                    .map(|c| format!("check {:?} to {}", c.name, c.moved.to)),
            )
            .chain(
                v.bites
                    .iter()
                    .filter_map(|b| Some(format!("bite {} to {}", b.id, b.moved.as_ref()?.to))),
            )
            .collect();
        why.push(format!(
            "the kept parts hold; moved, never judged here: {}",
            pieces.join("; ")
        ));
        VerdictKind::Moved
    } else if mark.kind == Kind::Reported {
        VerdictKind::Reported
    } else {
        let lighter = members.values().flatten().any(|r| {
            r.logs
                .iter()
                .any(|l| l.header.params.get("sim") == Some(&Value::from("stand-in")))
        });
        if mark.stand_in && lighter {
            why.push(
                "passed on a sim lighter than the stress scene (ADR 0001's stand-in label)"
                    .to_owned(),
            );
            VerdictKind::StandIn
        } else {
            VerdictKind::Pass
        }
    };
    for p in &v.parts {
        if kind != VerdictKind::Pass && kind != VerdictKind::Reported && p.verdict == kind {
            why.extend(p.why.iter().cloned());
        }
    }
    for b in &v.bites {
        let line = match b.status {
            BiteStatus::Missed => Some(format!(
                "bite {} did not fail: the check cannot be shown to work",
                b.id
            )),
            BiteStatus::NotRun => Some(format!("bite {}: no run yet", b.id)),
            BiteStatus::Invalid => Some(format!("bite {}: its run is invalid", b.id)),
            BiteStatus::Undecided => Some(format!(
                "bite {}: undecided (a check cannot be computed yet)",
                b.id
            )),
            BiteStatus::Shown | BiteStatus::Moved => None,
        };
        let wanted = match kind {
            VerdictKind::Fail => b.status == BiteStatus::Missed,
            VerdictKind::Invalid => b.status == BiteStatus::Invalid,
            VerdictKind::NotRun => matches!(b.status, BiteStatus::NotRun | BiteStatus::Undecided),
            _ => false,
        };
        if wanted {
            why.extend(line);
        }
    }
    if mark.arm_rule && kind == VerdictKind::Fail {
        why.push("the Arm rule (ADR 0001): an LG aarch64 mismatch (the room on x86_64) whose x86-64 re-decode agrees is a cross-architecture finding; this judge applies it to the decoded hashes (decoded_hash_mismatch_count, against the x86-64 re-decode), and the shot view test's and throw landing's kinds with their figures (U4h)".to_owned());
    }
    v.report = report_values(mark, &v.parts, &members, all, ctx.parts);
    v.verdict = kind;
    v.why = why;
    v
}

/// One verdict per mark, in `marks.json`'s order.
pub fn judge(marks: &Marks, logs: &[Log]) -> Vec<Verdict> {
    judge_only(marks, logs, &[])
}

/// The same for the marks `only` names (every mark when it names none). A precondition (`pre:<mark>`) is looked up
/// in the whole file all the same, so a mark judged alone still finds the mark its runs must pass.
pub fn judge_only(marks: &Marks, logs: &[Log], only: &[String]) -> Vec<Verdict> {
    let all = runs(logs);
    let none = figures::Parts::new();
    marks
        .marks
        .iter()
        .filter(|m| only.is_empty() || only.contains(&m.id))
        .map(|m| {
            judge_mark(
                m,
                &all,
                &Ctx {
                    marks,
                    mark: m,
                    all: &all,
                    parts: &none,
                },
            )
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::marks::Op;

    #[test]
    fn nearest_rank_matches_the_plan() {
        let p99 = Ratio::new(99, 100);
        assert_eq!(nearest_rank(36_000, p99), 35_640);
        assert_eq!(nearest_rank(18_000, p99), 17_820);
        assert_eq!(nearest_rank(72_000, p99), 71_280);
        assert_eq!(nearest_rank(54_000, p99), 53_460);
        assert_eq!(nearest_rank(1, p99), 1);
        assert_eq!(nearest_rank(100, p99), 99);
        assert_eq!(nearest_rank(101, p99), 100);
        assert_eq!(nearest_rank(1_000, Ratio::new(999, 1000)), 999);
        assert_eq!(nearest_rank(2, Ratio::new(1, 2)), 1);
        assert_eq!(nearest_rank(3, Ratio::new(1, 2)), 2);
    }

    #[test]
    fn statistics_are_exact() {
        let v: Vec<i64> = (1..=100).collect();
        assert_eq!(
            stat_of(&Stat::Pct(Ratio::new(99, 100)), None, &v),
            Ratio::int(99)
        );
        assert_eq!(stat_of(&Stat::Mean, None, &[1, 2]), Ratio::new(3, 2));
        assert_eq!(
            stat_of(&Stat::Sum, None, &[i64::MAX, i64::MAX]),
            Ratio::int(2 * i128::from(i64::MAX))
        );
        let over = Cond {
            op: Op::Gt,
            value: Ratio::int(90),
        };
        assert_eq!(stat_of(&Stat::Share, Some(over), &v), Ratio::new(1, 10));
        assert_eq!(stat_of(&Stat::Count, Some(over), &v), Ratio::int(10));
        assert_eq!(stat_of(&Stat::Max, None, &[3, -7, 5]), Ratio::int(5));
        assert_eq!(stat_of(&Stat::Min, None, &[3, -7, 5]), Ratio::int(-7));
    }
}
