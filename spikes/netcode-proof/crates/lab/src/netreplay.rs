//! `netreplay` (B3, plan-b3.md part D): a recording's commands replayed to a real room (npt-server) over one real
//! transport, for PM-0001-30's twin runs. The clients are the L1 pre-check's (precheck.rs's `ReplayClient`), one per
//! recorded slot, each over a link npt-bots opens, its token the room's token file's for its slot.
//!
//! - **Ticks:** the room starts at tick 0, so [`restamp`] moves the recording's first tick to room tick `start`, in a
//!   run and its twin alike. A client whose first snapshot comes at or after `start` less the lead is too late: VOID.
//! - **Pacing:** a client is stepped once a snapshot (something arrived and 20 ms passed since its last step, or a
//!   tick period passed), never into a link still connecting (the endpoint sends its `Join` once). A step sends one
//!   `Input`: the room's I/O step passes 2 a tick and drops the rest uncounted (pump.rs's Input bucket). A command
//!   stamped T goes out only once the newest snapshot tick the client had read is T less the lead or later: its clock
//!   may delay a send, never bring one forward, so a slow room or link gives late commands (`late-zero`), never ones
//!   refused for running ahead. A stalled client passes over the commands whose tick has run: its own count shows it.
//! - **The end:** the room ends itself and closes the links. A link closed before its client sent every command, a
//!   client that never joined, or a room that never ends makes the try VOID (exit 3). What the room made of the
//!   commands is its log's to say: the judge's `late-zero` and `all-ran` read it.

use std::collections::BTreeMap;
use std::net::SocketAddr;

use npt_client::ClientEndpoint;
use npt_link::LinkState;
use npt_sim::Command;
use npt_sim::replay::Recording;

use crate::precheck::{ReplayClient, commands_of};
use crate::scenario::SEC;

pub(crate) const USAGE: &str = "npt-lab netreplay --manifest <recordings.json> --name <entry> --recording <file> \
     (--count | --transport wt|ws --addr <ip:port> --pin <64 hex> --tokens <file> --start-tick <D> --lead <1-7> \
     [--server-name <name>] [--bite PM-0001-30/late-command])";

/// A VOID try's exit code.
pub(crate) const VOID: u8 = 3;
/// The bite a bites build's replay plants: one client's commands held until their tick has run.
const LATE_BITE: &str = "PM-0001-30/late-command";
/// A client is stepped when something arrived and this long has passed since its last step ...
const STEP_MIN_NS: u64 = 20_000_000;
/// ... or after this long with nothing: a tick period and a little.
const STEP_MAX_NS: u64 = 34_000_000;
/// How long every client has to join.
const JOIN_NS: u64 = 30 * SEC;

/// Each command's tick and view tick moved so that the recording's first tick runs at room tick `start`.
pub(crate) fn restamp(cmds: &mut BTreeMap<u8, Vec<Command>>, first_tick: u32, start: u32) {
    let by = start.wrapping_sub(first_tick);
    for c in cmds.values_mut().flatten() {
        c.tick = c.tick.wrapping_add(by);
        c.view_tick = c.view_tick.wrapping_add(by);
    }
}

/// One replay client on a real link.
pub(crate) struct NetClient {
    pub(crate) replay: ReplayClient,
    stepped_ns: Option<u64>,
    /// The newest snapshot tick it had read at its first step as a joined client.
    pub(crate) joined_at: Option<u32>,
    /// Commands it has put on the link (one passed over because its tick had run is not among them).
    pub(crate) sent: usize,
    pub(crate) closed: bool,
}

impl NetClient {
    pub(crate) fn new(replay: ReplayClient) -> NetClient {
        let (stepped_ns, joined_at) = (None, None);
        NetClient {
            replay,
            stepped_ns,
            joined_at,
            sent: 0,
            closed: false,
        }
    }

    /// One poll at `now` (the module text's pacing). `Err`: it joined at or after `start` less `lead`.
    pub(crate) fn poll(&mut self, now: u64, lead: u32, start: u32) -> Result<(), String> {
        let c = &mut self.replay;
        while let Some(r) = c.link.poll_recv(now) {
            c.inbox.push((r.channel, r.bytes, r.arrival_ns));
        }
        self.closed |= c.link.state() == LinkState::Closed;
        let since = self.stepped_ns.map_or(u64::MAX, |t| now.saturating_sub(t));
        let due = since >= STEP_MAX_NS || (since >= STEP_MIN_NS && !c.inbox.is_empty());
        if self.closed || c.link.state() != LinkState::Open || !due {
            return Ok(());
        }
        self.stepped_ns = Some(now);
        let ran = c.endpoint.newest_tick();
        if let (None, Some(slot), Some(t)) = (self.joined_at, c.endpoint.slot(), ran) {
            if t.saturating_add(lead) >= start {
                return Err(format!(
                    "client {slot} joined by tick {t}: too late for {start}"
                ));
            }
            self.joined_at = Some(t);
        }
        let before = c.next;
        c.step(now, ran.unwrap_or(0), lead);
        self.sent += c.next.saturating_sub(before.max(c.unrun));
        Ok(())
    }

    /// Whether every command went onto the link (the late-command bite's client is left to the room's log: it
    /// sends its held commands after their tick).
    fn sent_all(&self) -> bool {
        #[cfg(feature = "bites")]
        if self.replay.hold.is_some() {
            return true;
        }
        self.sent == self.replay.cmds.len()
    }
}

/// Polls `clients` on `clock`, `wait`ing between rounds, until the room has closed every link. `Err` is why the try
/// is VOID: a late join, no join within 30 s, no end within `limit_ns`, or a link closed before its commands went.
pub(crate) fn drive(
    clients: &mut [NetClient],
    (lead, start, limit_ns): (u32, u32, u64),
    clock: &dyn Fn() -> u64,
    wait: &mut dyn FnMut(),
) -> Result<(), String> {
    let t0 = clock();
    while !clients.iter().all(|c| c.closed) {
        let now = clock();
        for c in clients.iter_mut() {
            c.poll(now, lead, start)?;
        }
        let waited = now.saturating_sub(t0);
        let joined = |c: &NetClient| c.closed || c.replay.endpoint.slot().is_some();
        if waited > JOIN_NS && !clients.iter().all(joined) {
            return Err("a client had not joined after 30 s".to_owned());
        }
        if waited > limit_ns {
            return Err(format!("the room had not ended after {} s", limit_ns / SEC));
        }
        wait();
    }
    let short = clients
        .iter()
        .find(|c| c.joined_at.is_none() || !c.sent_all());
    short.map_or(Ok(()), |c| {
        let (slot, sent, all) = (c.replay.slot, c.sent, c.replay.cmds.len());
        Err(format!(
            "client {slot} sent {sent} of its {all} commands before its link closed"
        ))
    })
}

/// The recording `file`, checked against its entry `name` in `manifest`; the entry's line for the summary.
fn load(manifest: &str, name: &str, file: &str) -> Result<(Recording, String), String> {
    use sha2::{Digest, Sha256};
    let text = std::fs::read_to_string(manifest).map_err(|e| format!("{manifest}: {e}"))?;
    let entries = crate::hash::manifest(&text).map_err(|e| format!("{manifest}: {e}"))?;
    let entry = entries.iter().find(|e| e.name == name);
    let entry = entry.ok_or(format!("{manifest}: no entry {name:?}"))?;
    let bytes = std::fs::read(file).map_err(|e| format!("{file}: {e}"))?;
    let hex = |b: &u8| format!("{b:02x}");
    let sha: String = Sha256::digest(&bytes).iter().map(hex).collect();
    if bytes.len() as u64 != entry.bytes || sha != entry.sha256 {
        return Err(format!("{file}: sha256 {sha} is not the manifest's {name}"));
    }
    let rec = Recording::decode(&bytes).map_err(|e| format!("{file}: {e}"))?;
    let ticks = rec.ticks.len();
    Ok((
        rec,
        format!("recording {name}: sha256 {sha}, as the manifest's; {ticks} ticks"),
    ))
}

/// The subcommand: the lines to print, or (exit code, message).
pub(crate) fn main(argv: &[String]) -> Result<Vec<String>, (u8, String)> {
    let usage = |m: &str| (2u8, m.to_owned());
    let failed = |m: String| (1u8, m);
    let (mut map, mut count) = (BTreeMap::new(), false);
    let mut it = argv.iter().map(String::as_str);
    while let Some(flag) = it.next() {
        if flag == "--count" {
            count = true;
        } else if let (Some(k), Some(v)) = (flag.strip_prefix("--"), it.next()) {
            map.insert(k, v);
        } else {
            return Err(usage("each option is --name value (or --count)"));
        }
    }
    let mut need = |k: &str| map.remove(k).ok_or((2u8, format!("--{k} is required")));
    let (manifest, name, file) = (need("manifest")?, need("name")?, need("recording")?);
    let (rec, line) = load(manifest, name, file).map_err(failed)?;
    let mut cmds = commands_of(&rec).map_err(failed)?;
    let total: usize = cmds.values().map(Vec::len).sum();
    if count {
        let counts = format!("commands {total} clients {}", cmds.len());
        return Ok(vec![line, counts]);
    }
    let (transport, addr, pin) = (need("transport")?, need("addr")?, need("pin")?);
    let addr: SocketAddr = addr.parse().map_err(|_| usage("--addr: an ip:port"))?;
    let pin = npt_bots::pin_from_hex(pin).ok_or(usage("--pin: 64 lowercase hex digits"))?;
    let (tokens, start, lead) = (need("tokens")?, need("start-tick")?, need("lead")?);
    let start: u32 = start.parse().map_err(|_| usage("--start-tick: a tick"))?;
    let lead: u32 = lead.parse().map_err(|_| usage("--lead: 1 to 7"))?;
    let server_name = map.remove("server-name").unwrap_or("localhost");
    let bite = map.remove("bite");
    let ranges = ["wt", "ws"].contains(&transport) && (1..=7).contains(&lead) && start > lead + 1;
    if !ranges || !map.is_empty() {
        return Err(usage(
            "wt or ws; a lead of 1 to 7; a start tick above it; no other option",
        ));
    }
    if bite.is_some_and(|b| b != LATE_BITE || !cfg!(feature = "bites")) {
        return Err(usage("--bite: the late-command bite, a bites build only"));
    }
    restamp(&mut cmds, rec.first_tick, start);
    let slots = cmds.keys().max().map_or(0, |s| usize::from(*s) + 1);
    let tokens = npt_bots::read_tokens(tokens, slots).map_err(failed)?;
    let links = npt_bots::NetLinks::new().map_err(|e| failed(format!("the I/O runtime: {e}")))?;
    let mut clients = Vec::new();
    for (&slot, list) in &cmds {
        let link = match transport {
            "wt" => links.wt(addr, pin),
            _ => links.ws(addr, server_name, pin),
        };
        let link = link.map_err(|e| failed(format!("client {slot}: {e}")))?;
        let (token, bind) = (tokens[usize::from(slot)], [slot; 16]);
        let (version, content_hash) = (npt_proto::PROTOCOL_VERSION, npt_proto::CONTENT_HASH);
        let join = npt_proto::Join {
            token,
            bind,
            version,
            content_hash,
        };
        let endpoint = ClientEndpoint::new(join, npt_sim::TICK_HZ).with_lead(lead);
        #[allow(unused_mut, reason = "the bites build sets the first client's hold")]
        let mut replay = ReplayClient::new(slot, endpoint, link, list.clone());
        // The late-command bite (bites builds only): the first client holds its commands from its 60th on.
        #[cfg(feature = "bites")]
        if bite.is_some() && clients.is_empty() {
            replay.hold = list.get(60).map(|c| c.tick);
        }
        clients.push(NetClient::new(replay));
    }
    let ticks = u64::from(start) + rec.ticks.len() as u64;
    let limit_ns = ticks * SEC / u64::from(npt_sim::TICK_HZ) + 60 * SEC;
    let mut nap = || std::thread::sleep(std::time::Duration::from_millis(1));
    let ran = drive(
        &mut clients,
        (lead, start, limit_ns),
        &npt_bots::now_ns,
        &mut nap,
    );
    let sent: usize = clients.iter().map(|c| c.sent).sum();
    let joins = clients.iter().filter_map(|c| c.joined_at);
    let (first, last) = (joins.clone().min().unwrap_or(0), joins.max().unwrap_or(0));
    let n = clients.len();
    let run = format!(
        "netreplay: transport {transport}, {n} clients, lead {lead}, start tick {start}, commands {total}, \
         sent {sent}, first snapshots at ticks {first} to {last}"
    );
    match ran {
        Ok(()) => Ok(vec![line, format!("{run}: OK")]),
        Err(why) => Err((VOID, format!("{run}: VOID: {why}"))),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::scenario::{Bites, MAX_DATAGRAM, Server, join_of, wake};
    use npt_link::{Link, Loopback};
    use npt_sim::{Scene, StandIns};
    use std::ops::Range;

    const START: u32 = 40;
    const LEAD: u32 = 7;
    const TICKS: u32 = 60;
    const MS: u64 = 1_000_000;

    /// A run's World hash per tick, the room's late, refused and accepted commands, its clients, a VOID reason.
    type Out = (Vec<u64>, [u64; 3], Vec<NetClient>, Option<String>);

    fn client(slot: u8, link: Loopback, cmds: Vec<Command>) -> NetClient {
        let endpoint = ClientEndpoint::new(join_of(5, slot), npt_sim::TICK_HZ).with_lead(LEAD);
        NetClient::new(ReplayClient::new(slot, endpoint, Box::new(link), cmds))
    }

    /// Two replay clients against the lab's in-process room over Loopback, on simulated time in 1 ms rounds: the
    /// synthetic recording's commands of slots 0 and 1, moved to room tick `START`; the room ends after their last
    /// tick and drops its links. Client 1's link is accepted `late_ms` in; `stall` skips client 0's polls and
    /// `freeze` the room's wakes over those ms; `twice` stamps client 1's last command for the tick of the one
    /// before it; `hold` is client 0's late-command bite (bites builds).
    fn run(
        late_ms: u64,
        stall: Range<u64>,
        freeze: Range<u64>,
        twice: bool,
        hold: Option<u32>,
    ) -> Out {
        let scene = Scene::stress().with_stand_ins(StandIns::OFF);
        let rec = Recording::synthetic(&scene, 5, 1_000, TICKS, 2_000);
        let mut cmds: BTreeMap<u8, Vec<Command>> = BTreeMap::new();
        let all = rec.ticks.iter().flat_map(|t| &t.commands).map(|(c, _)| *c);
        for c in all.filter(|c| c.slot < 2) {
            let list = cmds.entry(c.slot).or_default();
            if list.last().is_none_or(|l| l.tick != c.tick) {
                list.push(c);
            }
        }
        restamp(&mut cmds, 1_000, START);
        if let Some(last) = cmds
            .get_mut(&1)
            .and_then(|l| l.last_mut())
            .filter(|_| twice)
        {
            last.tick -= 1;
        }
        let mut server = Some(Server::build(&scene, 5, 0, 2, 0, 0, &Bites::default()));
        let mut schedule = npt_server::Schedule::new(npt_sim::TICK_HZ, npt_sim::LOOP_CATCHUP);
        let mut listener = npt_l1::L1Net::new(5).listener();
        let (mut ends, mut clients) = (Vec::new(), Vec::new());
        for (&slot, list) in &cmds {
            let (s, c) = Loopback::pair(MAX_DATAGRAM);
            ends.push((
                u64::from(slot) * late_ms,
                Some(Box::new(s) as Box<dyn Link>),
            ));
            clients.push(client(slot, c, list.clone()));
        }
        #[cfg(feature = "bites")]
        clients
            .iter_mut()
            .take(1)
            .for_each(|c| c.replay.hold = hold);
        let (_, mut hashes, mut counts, mut void) = (hold, Vec::new(), [0; 3], None);
        for ms in 0..20_000 {
            let now = ms * MS;
            if let Some(sv) = server.as_mut().filter(|_| !freeze.contains(&ms)) {
                for (at, end) in &mut ends {
                    if let Some(link) = end.take_if(|_| *at <= ms) {
                        sv.accept(link, now);
                    }
                }
                for _ in 0..wake(sv, listener.as_mut(), &mut schedule, now).to_run {
                    sv.room.tick();
                    hashes.push(npt_sim::SimCore::state_hash(sv.room.sim()));
                    for slot in 0..2 {
                        let (d, k) = (sv.room.take_datagrams(slot), sv.room.take_control(slot));
                        sv.send(slot, &d, &k, now).expect("sent");
                    }
                }
                if hashes.len() >= (START + TICKS) as usize {
                    for k in (0..2)
                        .filter_map(|s| sv.room.client(s))
                        .map(|c| c.counters())
                    {
                        let refused = k.lead_refused + k.not_newer + k.seq_refused + k.buffer_full;
                        let add = [k.late, refused, k.commands_buffered];
                        counts.iter_mut().zip(add).for_each(|(c, x)| *c += x);
                    }
                    server = None;
                }
            }
            for (i, c) in clients.iter_mut().enumerate() {
                if !(i == 0 && stall.contains(&ms)) {
                    void = void.or(c.poll(now, LEAD, START).err());
                }
            }
            if void.is_some() || clients.iter().all(|c| c.closed) {
                break;
            }
        }
        (hashes, counts, clients, void)
    }

    /// A command of slot 0 that only its ticks tell apart.
    fn command(tick: u32, view_tick: u32) -> Command {
        let c = Recording::synthetic(&Scene::stress(), 5, 0, 1, 2_000).ticks[0].commands[0].0;
        Command {
            slot: 0,
            tick,
            view_tick,
            ..c
        }
    }

    #[test]
    fn b3_restamp_moves_ticks_and_view_ticks_to_the_start_tick_wrap_included() {
        let pair = vec![command(u32::MAX, u32::MAX - 2), command(0, u32::MAX)];
        let mut cmds = BTreeMap::from([(0u8, pair)]);
        restamp(&mut cmds, u32::MAX, 300);
        let moved: Vec<(u32, u32)> = cmds[&0].iter().map(|c| (c.tick, c.view_tick)).collect();
        assert_eq!(moved, [(300, 298), (301, 300)]);
    }

    /// The replay over Loopback: every command sent once and accepted, none late or refused; a second run whose
    /// second client joins 600 ms later gives the same World on every tick.
    #[test]
    fn b3_a_replay_reaches_the_room_whole_and_a_later_join_gives_the_same_world() {
        let (a, b) = (
            run(0, 0..0, 0..0, false, None),
            run(600, 0..0, 0..0, false, None),
        );
        let total: usize = a.2.iter().map(|c| c.replay.cmds.len()).sum();
        for (hashes, counts, clients, void) in [&a, &b] {
            assert_eq!(
                (void.as_deref(), hashes.len()),
                (None, (START + TICKS) as usize)
            );
            assert_eq!(*counts, [0, 0, total as u64], "late, refused, accepted");
            let early = |c: &NetClient| c.joined_at.is_some_and(|t| t + LEAD < START);
            assert!(clients.iter().all(|c| c.sent_all() && early(c)));
        }
        assert!(
            total > 100 && a.0 == b.0,
            "{total} commands; the same World on every tick"
        );
        assert_ne!(
            a.2[1].joined_at, b.2[1].joined_at,
            "the second client joined at another tick"
        );
    }

    /// What must never count: a client that joins too late (VOID); a stalled client, whose passed-over commands
    /// show in its own count and in the room's; a command the room refuses (stamped for a tick it already holds
    /// one for), which only the room's counts show; a frozen room, which makes commands late and none refused.
    #[test]
    fn b3_a_late_join_a_stalled_client_a_refused_command_and_a_frozen_room_never_count() {
        let late = run(1_200, 0..0, 0..0, false, None);
        assert!(
            late.3
                .is_some_and(|w| w.contains("client 1 joined by tick"))
        );
        let (_, counts, clients, _) = run(0, 1_700..2_100, 0..0, false, None);
        let total: u64 = clients.iter().map(|c| c.replay.cmds.len() as u64).sum();
        assert!(!clients[0].sent_all() && clients[1].sent_all());
        assert!(
            counts[2] < total && counts[1] == 0,
            "accepted short: {counts:?}"
        );
        let (_, counts, clients, _) = run(0, 0..0, 0..0, true, None);
        assert_eq!(counts, [0, 1, total - 1], "late, refused, accepted");
        assert!(
            clients.iter().all(NetClient::sent_all),
            "its clients cannot see it"
        );
        let (_, counts, _, _) = run(0, 0..0, 1_700..2_200, false, None);
        assert!(
            counts[0] > 0 && counts[1] == 0,
            "late, never refused: {counts:?}"
        );
    }

    /// The late-command bite (bites builds): the first client holds its commands from a tick on until that tick
    /// has run, so the room counts them late, refuses none, and the count stays whole.
    #[cfg(feature = "bites")]
    #[test]
    fn b3_the_late_command_bite_makes_commands_late_and_keeps_the_count_whole() {
        let (_, [late, refused, accepted], clients, _) =
            run(0, 0..0, 0..0, false, Some(START + 20));
        let total: u64 = clients.iter().map(|c| c.replay.cmds.len() as u64).sum();
        assert!(
            late >= 1 && refused == 0 && late + accepted == total,
            "{late} late, {accepted} accepted"
        );
    }

    /// `drive`'s end: a link the room closes before the client sent its commands makes the try VOID, by name.
    #[test]
    fn b3_a_link_closed_before_every_command_was_sent_is_void() {
        let (server_end, link) = Loopback::pair(MAX_DATAGRAM);
        let mut clients = [client(0, link, vec![command(50, 49)])];
        drop(server_end);
        let now = std::cell::Cell::new(0u64);
        let (clock, mut wait) = (|| now.get(), || now.set(now.get() + MS));
        let why = drive(&mut clients, (LEAD, START, SEC), &clock, &mut wait);
        assert_eq!(
            why.expect_err("void"),
            "client 0 sent 0 of its 1 commands before its link closed"
        );
    }
}
