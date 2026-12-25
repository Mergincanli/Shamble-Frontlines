import { cutText, isWorkerToPage, Ring, type PageToWorker, type TunedGun, type WorkerStats } from "@shamble/sim-worker";
import { BLOCK_BYTES, BLOCK_LAYOUT, checkLayoutHash } from "@shamble/types";
import { ShotEvents } from "../shot/events.ts";
import { ReloadWatch } from "../soldier/reload-watch.ts";
import { ownGun } from "../soldier/rows.ts";
import { Blend } from "./blend.ts";
import { DummyTally } from "./dummy-tally.ts";
import { GunLatch } from "./gun-latch.ts";
import { EchoTally } from "./press-tally.ts";

// Where the page reads in a block, from the generated layout: a section's start plus the field's place in its row.
const { header: HEADER, echo: ECHO, link: LINK, own: OWN } = BLOCK_LAYOUT;
const TICK = HEADER.offset + HEADER.fields.tick.offset;
const HELD = ECHO.offset + ECHO.fields.held.offset;
const PRESSES_0 = ECHO.offset + ECHO.fields.presses_0_3.offset;
const PRESSES_1 = ECHO.offset + ECHO.fields.presses_4_7.offset;
const PRESSES_2 = ECHO.offset + ECHO.fields.presses_8_11.offset;
const PRESSES_3 = ECHO.offset + ECHO.fields.presses_12_15.offset;
const SENT = LINK.offset + LINK.fields.sent.offset;
const RECEIVED = LINK.offset + LINK.fields.received.offset;
const REFUSED = LINK.offset + LINK.fields.refused.offset;
const POST_USED = LINK.offset + LINK.fields.post_used.offset;
const OWN_SOLDIER = OWN.offset + OWN.fields.soldier.offset;
const OWN_STAMINA = OWN.offset + OWN.fields.stamina.offset;
const OWN_FLAGS = OWN.offset + OWN.fields.own_flags.offset;
const OWN_GUN = OWN.offset + OWN.fields.gun.offset;
const OWN_ROUNDS = OWN.offset + OWN.fields.rounds.offset;
const OWN_RELOAD = OWN.offset + OWN.fields.reload.offset;
/** How many of the newest blocks the page holds: the frame is drawn between two of them (`blend.ts`). */
const BLOCKS_HELD = 3;

// Written into the code by the build (vite.config.mjs, `define`): the literal `false` in a production build, where
// everything of the replay below is cut out and the Worker's verdict is a message the page does not know.
declare const __SHAMBLE_DEVTOOLS__: boolean;

/**
 * A development build's paced replay, as the link knows it: not asked for, running, or the Worker's verdict (how many
 * steps ran, the first step from 1 whose shared hash was not its file's or `null`, and the posts the Worker ignored).
 */
export type ReplayState = "none" | "running" | { readonly steps: number; readonly firstDifference: number | null; readonly ignoredPosts: number };

/** How the link reaches the Worker and stops it: the Worker itself, or a stand-in in tests. */
export interface WorkerPort {
  postMessage(message: PageToWorker, transfer: ArrayBuffer[]): void;
  terminate(): void;
}

/** One pause of the match while the tab was hidden. */
export interface PauseRecord {
  readonly hiddenMs: number;
  /** Ticks the page saw arrive between hiding and showing: 0, or the few that were already on their way. */
  readonly ticksWhileHidden: number;
}

/** What the link posts of the keys each frame: `KeyboardInput`, or a stand-in in tests. */
export interface KeySource {
  readonly held: number;
  word(index: 0 | 1 | 2 | 3): number;
  /** How many times the held buttons have changed so far: a small whole number, read every frame. */
  readonly changes: number;
  /** When a key last went down or up, on the clock both sides share: read only on the frame that takes a change up. */
  readonly changedAt: number;
}

/**
 * What the link posts beside the keys each frame, as the Worker takes it: the wish across the map and the cursor's
 * ray. The page makes them from the keys, the camera and the cursor.
 */
export interface WishSource {
  /** The move as one word: x in bits 0 to 7 and y in bits 8 to 15, each a signed byte; 0 is no move. */
  readonly move: number;
  /** The cursor's ray in metres: its origin, then its direction. Six zeros are no ray. */
  readonly ox: number;
  readonly oy: number;
  readonly oz: number;
  readonly dx: number;
  readonly dy: number;
  readonly dz: number;
}

/** No move and no ray: what a page posts that makes neither. */
export const NO_WISH: WishSource = Object.freeze({ move: 0, ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 });

const DELIVERY_SAMPLES = 600;
/** How many of the newest posts the link remembers the held keys of: a power of two, far more than a tick lags. */
const POSTED = 64;

/**
 * The page's side of the hand-off (ADR 0002 part 5). It keeps the three newest blocks, each with the time its tick
 * was due and the one view made of it when it arrived, sends the older ones back to the Worker's pool with the next
 * frame's input (one message per frame), and checks the layout hash of the first block of every Worker start
 * before any offset of a block is trusted. From every block it reads the tick, the server's echo of the player's
 * input, the link's counts, the owner's soldier, stamina, flags and reload, and the shots (`shots`). Each frame it picks the
 * two blocks the frame is drawn between and how far between them (`pick`; the rule is `blend.ts`'s). The page never
 * touches the Wasm.
 *
 * It is also the one owner of "the match is over" (`end`): whatever ends the match, a message that makes no sense,
 * an error the Worker reports or an error event of the Worker itself, ends it here, once.
 */
export class WorkerLink {
  readonly #port: WorkerPort;
  readonly #now: () => number;
  readonly #delivery = new Ring(DELIVERY_SAMPLES);
  readonly #keyToTick = new Ring(DELIVERY_SAMPLES);
  // The one key change being timed: the post that first carried it and when the key changed (NaN: none), and the
  // keys' count of changes at the newest change that has been timed or is being timed.
  #keyPost = 0;
  #keyAt = Number.NaN;
  #keyChanges = 0;
  // The newest blocks, `#held` of them, in three rings that start at `#first` (the oldest): each one's buffer, the
  // one view made of it when it arrived, and when its tick was due. A block's arrival writes its place and reads
  // none back.
  readonly #heldBuffer: (ArrayBuffer | null)[] = [null, null, null];
  readonly #heldView: (DataView | null)[] = [null, null, null];
  readonly #heldDue = new Float64Array(BLOCKS_HELD);
  #first = 0;
  #held = 0;
  // The pair this frame is drawn between and the share: `pick` sets them. One rule for every tick rate, made when
  // the Worker says its own.
  #blend = new Blend(30);
  #older: DataView | null = null;
  #newer: DataView | null = null;
  // The picked frame's view time, for the next post: its ray is made from the picture this frame draws.
  #viewTick = 0;
  #viewFraction = 0;
  #ownSoldier = 0xffff_ffff;
  #ownStamina = 0;
  #ownFlags = 0;
  // A development build's memory of his gun for the readout; a production build has no readout and holds none.
  readonly #gun: GunLatch | null = __SHAMBLE_DEVTOOLS__ ? new GunLatch() : null;
  // And its tally of the other soldiers, the dummies: their falls and returns between two refreshes too.
  readonly #dummies: DummyTally | null = __SHAMBLE_DEVTOOLS__ ? new DummyTally() : null;
  // His gun in hand, its rounds and its reload, from every block: a frame may draw past the one a reload ended in.
  readonly #reload = new ReloadWatch();
  // The shots every block brought, taken once as it arrives, until a frame plays them (shot/events.ts).
  readonly #shots = new ShotEvents();
  // The buffers the page is done with, for the next input post: the first `#doneCount` places of a list that never
  // shrinks. So taking a block makes no list and, once the list has its size, grows none: what a block costs does
  // not depend on how many blocks fall between two frames.
  readonly #done: ArrayBuffer[] = [];
  #doneCount = 0;
  #layoutChecked = false;
  #hiddenAt: { timeMs: number; tick: number } | null = null;
  #ready = false;
  #blockBytes = 0;
  #tickHz = 0;
  #blocks = 0;
  #tick = 0;
  readonly #echo = new EchoTally();
  #echoHeld = 0;
  #sent = 0;
  #received = 0;
  #refused = 0;
  #postUsed = 0;
  #olderPosts = 0;
  // The newest posts' numbers and held keys, by number: what each block's echo is checked against.
  readonly #postedNumber = new Int32Array(POSTED);
  readonly #postedHeld = new Int32Array(POSTED);
  #wrongKeys = 0;
  #posts = 0;
  #failure = "";
  #stats: WorkerStats | null = null;
  #lastPause: PauseRecord | null = null;
  #pauses = 0;
  #replay: ReplayState = "none";
  /** Who waits for the Worker's answer to a tuned gun, the longest waiting first. */
  readonly #tunes: ((refusal: string) => void)[] = [];

  /** `now` is the clock both sides share: `performance.timeOrigin + performance.now()`. */
  constructor(port: WorkerPort, now: () => number) {
    this.#port = port;
    this.#now = now;
  }

  /** The newest block the page holds, or `null` before the first. */
  get newest(): ArrayBuffer | null {
    return this.#held === 0 ? null : (this.#heldBuffer[(this.#first + this.#held - 1) % BLOCKS_HELD] ?? null);
  }

  /**
   * The newest block the page holds, as the one view made of it when it arrived, or `null` before the first: for the
   * tools, which read between frames. Unlike the picked pair it is readable at any time: a block leaves the page
   * only after three newer ones have arrived.
   */
  get newestView(): DataView | null {
    return this.#held === 0 ? null : (this.#heldView[(this.#first + this.#held - 1) % BLOCKS_HELD] ?? null);
  }

  /** How many blocks the page holds: at most three. */
  get held(): number {
    return this.#held;
  }

  /**
   * Picks, for the frame being drawn now, the two held blocks it lies between and how far between them (`older`,
   * `newer`, `blend`), by the time each block's tick was due (`blend.ts`). Nothing is made here: the views are the
   * ones made when the blocks arrived.
   */
  pick(): void {
    this.#blend.pick(this.#now(), this.#heldDue, this.#first, this.#held);
    const { older, newer } = this.#blend;
    this.#older = older < 0 ? null : (this.#heldView[(this.#first + older) % BLOCKS_HELD] ?? null);
    this.#newer = newer < 0 ? null : (this.#heldView[(this.#first + newer) % BLOCKS_HELD] ?? null);
    // The frame's view time, now, as whole numbers: by the next frame's post the older block may have left.
    this.#viewTick = 0;
    this.#viewFraction = 0;
    if (this.#older === null || this.#newer === null) return;
    const share = this.#blend.share;
    const tick = this.#newer.getUint32(TICK, true);
    if (this.#older === this.#newer || share >= 1) {
      this.#viewTick = tick;
    } else if (this.#older.getUint32(TICK, true) === tick - 1) {
      this.#viewTick = tick - 1;
      // Never 0 between two blocks: that says the older one whole, without who only stands in the newer.
      this.#viewFraction = Math.max(1, Math.floor(share * 65_536));
    }
  }

  /** The older block of the picked pair; `null` until a block has arrived. Valid until the next block arrives. */
  get older(): DataView | null {
    return this.#older;
  }

  /** The newer block of the picked pair: the same block as `older` when one block is drawn whole. */
  get newer(): DataView | null {
    return this.#newer;
  }

  /** How far from `older` to `newer` the frame lies, 0 to 1. */
  get blend(): number {
    return this.#blend.share;
  }

  /** The allowance for late blocks the pick works with, in milliseconds. */
  get allowanceMs(): number {
    return this.#blend.allowanceMs;
  }

  /** The owner's soldier as the newest block names him: his row's id, all ones while there is none. */
  get ownSoldier(): number {
    return this.#ownSoldier;
  }

  /** The owner's stamina as the newest block gives it: his share of a full bar, 0 to 255. */
  get ownStamina(): number {
    return this.#ownStamina;
  }

  /** The owner's flags as the newest block gives them (rows.ts): his sprint is locked, he holds an aim, his reload's try is used up. */
  get ownFlags(): number {
    return this.#ownFlags;
  }

  /** The owner's gun in hand, its rounds and its reload as every block so far showed them. */
  get reload(): ReloadWatch {
    return this.#reload;
  }

  /** His gun as every block so far showed it, for the readout (`GunLatch`); `null` in a production build. */
  get gun(): GunLatch | null {
    return this.#gun;
  }

  /** The other soldiers as every block so far showed them, for the readout (`DummyTally`); `null` in a production build. */
  get dummies(): DummyTally | null {
    return this.#dummies;
  }

  /** The shots of every block so far, taken as each arrived and kept until a frame plays them. */
  get shots(): ShotEvents {
    return this.#shots;
  }

  /** From the Worker's finished step to the page holding the block, in milliseconds. */
  get delivery(): Ring {
    return this.#delivery;
  }

  /**
   * From a key going down or up to the start of the first tick whose command was built from a post that held the
   * change, in milliseconds: one key change is timed at a time. A press that waits its turn behind an earlier
   * press of the same button is applied a tick later than this says.
   */
  get keyToTick(): Ring {
    return this.#keyToTick;
  }

  /** The Worker has loaded the Wasm and the match runs. */
  get ready(): boolean {
    return this.#ready;
  }

  get blockBytes(): number {
    return this.#blockBytes;
  }

  get tickHz(): number {
    return this.#tickHz;
  }

  /** Blocks received so far. */
  get blocks(): number {
    return this.#blocks;
  }

  /** The tick of the newest block. */
  get tick(): number {
    return this.#tick;
  }

  /** What the server echoed so far, counted from every block: presses and releases. */
  get echo(): EchoTally {
    return this.#echo;
  }

  /** The buttons the newest block's echo holds as held, one bit each. */
  get echoHeld(): number {
    return this.#echoHeld;
  }

  /** The newest block's count of messages the endpoint sent and received, and of messages either side refused. */
  get sent(): number {
    return this.#sent;
  }

  get received(): number {
    return this.#received;
  }

  get refused(): number {
    return this.#refused;
  }

  /** The number of the post from which the last command the server ran was built. */
  get postUsed(): number {
    return this.#postUsed;
  }

  /**
   * Ticks whose command was built from an older post than the tick before it used: the server ran the keys out of
   * order. On a Worker that keeps the newest post by its number this stays 0.
   */
  get olderPosts(): number {
    return this.#olderPosts;
  }

  /**
   * Ticks whose echo held other keys than the post the tick used: a release or a press that came early, late or
   * was rolled back. Checked for every block whose post the link still remembers; on a sound Worker this stays 0.
   */
  get wrongKeys(): number {
    return this.#wrongKeys;
  }

  /** Input messages posted so far: one per drawn frame. */
  get posts(): number {
    return this.#posts;
  }

  /** Why the match stopped, in plain words; empty while it runs. */
  get failure(): string {
    return this.#failure;
  }

  /** The Worker's newest report, once one has arrived. */
  get stats(): WorkerStats | null {
    return this.#stats;
  }

  /** The paced replay: not asked for, running, or the Worker's verdict. Always "none" in a production build. */
  get replayState(): ReplayState {
    return this.#replay;
  }

  /**
   * Development builds only: asks the Worker to end the live match and replay a recording in its place, at live
   * pace: the recording's bytes, the frozen content it ran on and its hashes file, all three transferred, and how
   * many steps (0: all). Once, and only while the match runs: after a failure nothing is posted.
   */
  replay(recording: ArrayBuffer, bundle: ArrayBuffer, hashes: ArrayBuffer, steps: number): void {
    if (!__SHAMBLE_DEVTOOLS__ || !this.#ready || this.#failure !== "" || this.#replay !== "none") return;
    this.#replay = "running";
    this.#port.postMessage({ type: "replay", recording, bundle, hashes, steps }, [recording, bundle, hashes]);
  }

  /**
   * Development builds only: asks the Worker to put four numbers into the match's gun of rank `gun` from its next tick on
   * (the gun panel). `answered` is told once: "" when the match plays them, else why it keeps its own, at once when no match runs.
   */
  tuneGun(gun: number, numbers: TunedGun, answered: (refusal: string) => void): void {
    if (!__SHAMBLE_DEVTOOLS__) return;
    if (!this.#ready || this.#failure !== "") {
      answered("no match is running: there is no gun to tune");
      return;
    }
    this.#tunes.push(answered);
    this.#port.postMessage({ type: "tune-gun", gun, ...numbers }, []);
  }

  get lastPause(): PauseRecord | null {
    return this.#lastPause;
  }

  get pauses(): number {
    return this.#pauses;
  }

  /**
   * Starts the match on the content bundle's bytes. They are transferred, not copied: after this call the page holds
   * them no more (a copy the page wants to read is made before).
   */
  start(padBytes: number, bundle: ArrayBuffer): void {
    this.#port.postMessage({ type: "start", padBytes, bundle }, [bundle]);
  }

  /**
   * Ends the match. The first call keeps the reason, stops the Worker (it would run on and fill memory with blocks
   * nobody takes) and returns true; every later call changes nothing and returns false, so one cause is one error.
   */
  end(reason: string): boolean {
    if (this.#failure !== "") return false;
    this.#failure = reason === "" ? "no reason was given" : reason;
    this.#port.terminate();
    return true;
  }

  /**
   * The Worker's own error event (a script that did not load, a throw outside the Wasm) ends the match. Its text is
   * the browser's and has no bound of its own: it is cut to the bound the Worker keeps for a thrown text. A script
   * that did not load gives a plain event, with no text at all. Returns the reason, or an empty string when the match
   * had already ended.
   */
  workerError(message: string | undefined): string {
    const said = typeof message === "string" && message !== "" ? message : "the Worker failed";
    return this.end(cutText(said)) ? this.#failure : "";
  }

  /** The Worker's message event. Unpacking it is part of the hand-off's cost, so it happens in here, by name. */
  receive(event: { readonly data: unknown }): string {
    return this.onMessage(event.data);
  }

  /**
   * A message from the Worker. Returns the reason when this message ended the match (the page counts and shows it),
   * or an empty string. After the end whatever still arrives is ignored.
   */
  onMessage(data: unknown): string {
    if (this.#failure !== "") return "";
    if (!isWorkerToPage(data)) return this.#fail("the Worker sent a message the page does not know");
    switch (data.type) {
      case "ready":
        this.#ready = true;
        this.#blockBytes = data.blockBytes;
        this.#tickHz = data.tickHz;
        this.#blend = new Blend(data.tickHz);
        this.#layoutChecked = false;
        // A Worker that starts again has used no post yet: its first block is not behind the old one's last.
        this.#postUsed = 0;
        return "";
      case "block":
        return this.#takeBlock(data.buffer, data.startAt, data.doneAt, data.dueAt);
      case "report":
        this.#stats = data.stats;
        return "";
      case "error":
        return this.#fail(data.message);
      case "replay-done":
        // A development build alone gets here: a production build's guard does not know the message.
        if (__SHAMBLE_DEVTOOLS__) this.#replay = { steps: data.steps, firstDifference: data.firstDifference, ignoredPosts: data.ignoredPosts };
        return "";
      case "gun-tuned":
        // Again a development build alone; the Worker answers in the order it was asked.
        if (__SHAMBLE_DEVTOOLS__) this.#tunes.shift()?.(data.refusal);
        return "";
      default: {
        // A kind added to `WorkerToPage` does not compile until it has its case above.
        const unhandled: never = data;
        return unhandled;
      }
    }
  }

  #takeBlock(buffer: ArrayBuffer, startAt: number, doneAt: number, dueAt: number): string {
    if (!this.#layoutChecked) {
      const check = checkLayoutHash(buffer);
      if (!check.ok) return this.#fail(`the block's layout is not the page's (${check.reason}): the page and the Wasm are from different builds`);
      this.#layoutChecked = true;
    }
    if (buffer.byteLength !== this.#blockBytes) return this.#fail(`a block of ${buffer.byteLength} bytes, not ${this.#blockBytes}`);
    // The hash says the layouts agree; the length is still checked before any place past the header is read.
    if (buffer.byteLength < BLOCK_BYTES) return this.#fail(`a block of ${buffer.byteLength} bytes is shorter than its ${BLOCK_BYTES} bytes of sections`);
    const arrivedAt = this.#now();
    this.#delivery.push(arrivedAt - doneAt);
    this.#blend.arrived(arrivedAt - dueAt);
    // The one view of this block: the picture reads it through this one, so a frame makes none.
    const view = new DataView(buffer);
    let place = (this.#first + this.#held) % BLOCKS_HELD;
    if (this.#held === BLOCKS_HELD) {
      // Three are held: the oldest goes back with the next frame's post, and the new block takes its place in
      // the rings, which then start one place on.
      place = this.#first;
      const oldest = this.#heldBuffer[place];
      if (oldest !== null && oldest !== undefined) {
        this.#done[this.#doneCount] = oldest;
        this.#doneCount += 1;
      }
      this.#first = (this.#first + 1) % BLOCKS_HELD;
      // The picked pair may name the block that leaves: no view of a block on its way back is kept.
      this.#older = null;
      this.#newer = null;
    } else {
      this.#held += 1;
    }
    this.#heldBuffer[place] = buffer;
    this.#heldView[place] = view;
    this.#heldDue[place] = dueAt;
    this.#blocks += 1;
    this.#tick = view.getUint32(TICK, true);
    // Its shots, now: the frame's pick of two blocks may never draw this one.
    this.#shots.take(view);
    this.#echoHeld = view.getUint32(HELD, true);
    // A replayed recording's blocks echo the recording's keys and name the recording's posts, not this page's: the
    // press tally and the three checks of the page's own posts below are a live match's alone (development builds).
    const live = !__SHAMBLE_DEVTOOLS__ || this.#replay === "none";
    if (live) {
      this.#echo.take(
        this.#echoHeld,
        view.getUint32(PRESSES_0, true),
        view.getUint32(PRESSES_1, true),
        view.getUint32(PRESSES_2, true),
        view.getUint32(PRESSES_3, true),
      );
    }
    this.#sent = view.getUint32(SENT, true);
    this.#received = view.getUint32(RECEIVED, true);
    this.#refused = view.getUint32(REFUSED, true);
    // The owner's part, once per block: what the page shows of him needs no read of a block per frame.
    this.#ownSoldier = view.getUint32(OWN_SOLDIER, true);
    this.#ownStamina = view.getUint8(OWN_STAMINA);
    this.#ownFlags = view.getUint8(OWN_FLAGS);
    this.#reload.take(this.#tick, this.#tickHz, this.#ownSoldier, view.getUint8(OWN_GUN), view.getUint32(OWN_ROUNDS, true), view.getUint32(OWN_RELOAD, true));
    // His gun, from every block and not only the ones a readout's refresh falls on: a replay's blocks too, since the
    // readout shows the soldier of whatever match the blocks are of.
    if (__SHAMBLE_DEVTOOLS__ && this.#gun !== null) this.#gun.take(this.#tick, ownGun(view));
    if (__SHAMBLE_DEVTOOLS__ && this.#dummies !== null) this.#dummies.take(this.#tick, view);
    const postUsed = view.getUint32(POST_USED, true);
    if (!live) {
      this.#postUsed = postUsed;
      return "";
    }
    // Behind the post the tick before used, around the 32-bit circle.
    if ((postUsed - this.#postUsed) >>> 0 >= 0x8000_0000) this.#olderPosts += 1;
    this.#postUsed = postUsed;
    // The keys the server holds are the keys of the post this tick used, exactly.
    const posted = postUsed & (POSTED - 1);
    if (this.#postedNumber[posted] === (postUsed | 0) && this.#postedHeld[posted] !== this.#echoHeld) this.#wrongKeys += 1;
    // The post this tick used is the timed one or a later one, around the 32-bit circle: the tick took the change up.
    if (!Number.isNaN(this.#keyAt) && (this.#postUsed - this.#keyPost) >>> 0 < 0x8000_0000) {
      this.#keyToTick.push(startAt - this.#keyAt);
      this.#keyAt = Number.NaN;
    }
    return "";
  }

  #fail(reason: string): string {
    this.end(reason);
    return this.#failure;
  }

  /**
   * Once per drawn frame, before its pick: the newest input (the buttons held, the running press counts four to a
   * word, the move and the cursor's ray as they are given, and the view time of the last picked frame, whose picture
   * the ray was made from), with the buffers the page is done with riding back to the pool.
   * The post's number is the count of posts so far, around the 32-bit circle. The message and its list of buffers
   * are made here and given away with the post.
   */
  frame(keys: KeySource, wish: WishSource): void {
    if (!this.#ready || this.#failure !== "") return;
    const returned = this.#done.slice(0, this.#doneCount);
    this.#doneCount = 0;
    this.#posts += 1;
    const post = this.#posts >>> 0;
    // A key change is seen by the keys' count of changes, a small whole number. The time of the change, a real
    // number, is read only on the frame that takes the change up: read every frame it was a number on the heap every
    // frame, until the browser has optimised this function (the allocation spec's walking window found it).
    if (keys.changes !== this.#keyChanges && Number.isNaN(this.#keyAt)) {
      this.#keyChanges = keys.changes;
      this.#keyAt = keys.changedAt;
      this.#keyPost = post;
    }
    const held = keys.held;
    this.#postedNumber[post & (POSTED - 1)] = post | 0;
    this.#postedHeld[post & (POSTED - 1)] = held;
    const message = {
      type: "input",
      post,
      held,
      p0: keys.word(0),
      p1: keys.word(1),
      p2: keys.word(2),
      p3: keys.word(3),
      move: wish.move,
      ox: wish.ox,
      oy: wish.oy,
      oz: wish.oz,
      dx: wish.dx,
      dy: wish.dy,
      dz: wish.dz,
      viewTick: this.#viewTick,
      viewFraction: this.#viewFraction,
      returned,
    } as const;
    this.#port.postMessage(message, returned);
  }

  /** The tab was hidden or shown: the Worker pauses the match, and the page records what the pause was. */
  visibility(hidden: boolean): void {
    if (this.#failure !== "") return;
    this.#port.postMessage({ type: "visibility", hidden }, []);
    if (hidden) {
      // The Worker lets go of every key while the tab is hidden: so do the posts it may still use.
      this.#postedHeld.fill(0);
      this.#hiddenAt = { timeMs: this.#now(), tick: this.#tick };
    } else if (this.#hiddenAt !== null) {
      this.#pauses += 1;
      this.#lastPause = { hiddenMs: this.#now() - this.#hiddenAt.timeMs, ticksWhileHidden: this.#tick - this.#hiddenAt.tick };
      this.#hiddenAt = null;
    }
  }

  requestReport(): void {
    if (this.#ready && this.#failure === "") this.#port.postMessage({ type: "report-request" }, []);
  }
}
