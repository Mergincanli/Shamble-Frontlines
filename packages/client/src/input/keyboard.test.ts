import { expect, test } from "vitest";
import { BUTTON_NAMES } from "./actions.ts";
import { KeyboardInput } from "./keyboard.ts";

const words = (keys: KeyboardInput): number[] => [keys.word(0), keys.word(1), keys.word(2), keys.word(3)];
/** The mouse's buttons as a pointer event names them: the one that changed (`button`), and those held (`buttons`). */
const LEFT = 0;
const RIGHT = 2;
const MIDDLE = 1;
const LEFT_HELD = 1;
const RIGHT_HELD = 2;
const MIDDLE_HELD = 4;
/** Two buttons no row of the table has: the fourth (`button` 3, `buttons` 8) and the fifth (`button` 4, `buttons` 16). */
const FOURTH_HELD = 8;
const FIFTH_HELD = 16;
/** The aim's bit in the held buttons, and its count's place in the second word (button 6: the third byte). */
const AIM = 1 << 6;
const aimCount = (keys: KeyboardInput): number => (keys.word(1) >>> 16) & 0xff;
/** Fire's bit, and its count's place (button 7: the second word's fourth byte). */
const FIRE = 1 << 7;
const fireCount = (keys: KeyboardInput): number => (keys.word(1) >>> 24) & 0xff;

test("each key is its button: held while down, counted once per press, by the key's place and not its letter", () => {
  const keys = new KeyboardInput();
  expect(BUTTON_NAMES).toEqual(["W", "A", "S", "D", "Space", "Shift", "RMB", "LMB", "R", "Q"]);
  const codes = ["KeyW", "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft"];
  codes.forEach((code, button) => {
    expect(keys.key(code, true, false, 10 + button)).toBe(true);
    expect(keys.held).toBe((2 << button) - 1);
  });
  // Buttons 0 to 3 in the first word, one count per byte; 4 and 5 in the second.
  expect(words(keys)).toEqual([0x0101_0101, 0x0000_0101, 0, 0]);
  expect([keys.presses, keys.releases, keys.changedAt, keys.changes]).toEqual([6, 0, 15, 6]);
  expect([...keys.pressesByButton]).toEqual([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  codes.forEach((code) => keys.key(code, false, false, 20));
  expect([keys.held, keys.presses, keys.releases]).toEqual([0, 6, 6]);
  // The counts never go back.
  expect(words(keys)).toEqual([0x0101_0101, 0x0000_0101, 0, 0]);
  // A key that is not the game's is nobody's: nothing changes, and the browser keeps it.
  for (const code of ["KeyE", "Enter", "", "keyw"]) expect(keys.key(code, true, false, 30)).toBe(false);
  expect([keys.held, keys.presses, keys.changedAt, keys.changes]).toEqual([0, 6, 20, 12]);
});

test("a held key's repeats count nothing, and a tap between two frames is still counted", () => {
  const keys = new KeyboardInput();
  keys.key("Space", true, false, 1);
  for (let i = 0; i < 30; i += 1) expect(keys.key("Space", true, true, 2 + i)).toBe(true);
  // One change: the 30 repeats are none.
  expect([keys.held, keys.presses, keys.changedAt, keys.changes]).toEqual([1 << 4, 1, 1, 1]);
  keys.key("Space", false, false, 40);
  // Down and up again before anyone read it: nothing is held, and the count holds the tap.
  keys.key("KeyW", true, false, 41);
  keys.key("KeyW", false, false, 42);
  expect([keys.held, keys.word(0), keys.presses, keys.releases]).toEqual([0, 1, 2, 2]);
  // A key that went down before the page had the focus: its repeats are no press, and its key-up is nothing.
  expect(keys.key("KeyA", true, true, 49)).toBe(true);
  expect([keys.held, keys.presses]).toEqual([0, 2]);
  keys.key("KeyA", false, false, 50);
  expect([keys.presses, keys.releases, keys.changedAt, keys.changes]).toEqual([2, 2, 42, 4]);
});

test("either Shift is the one button, held while either is down", () => {
  const keys = new KeyboardInput();
  keys.key("ShiftLeft", true, false, 1);
  keys.key("ShiftRight", true, false, 2);
  expect([keys.held, keys.presses]).toEqual([1 << 5, 1]);
  keys.key("ShiftLeft", false, false, 3);
  expect([keys.held, keys.releases]).toEqual([1 << 5, 0]);
  keys.key("ShiftRight", false, false, 4);
  // Two changes of the one button: the second Shift going down and the first coming up changed nothing.
  expect([keys.held, keys.presses, keys.releases, keys.changedAt, keys.changes]).toEqual([0, 1, 1, 4, 2]);
});

test("losing the focus releases every key, and the counts stay", () => {
  const keys = new KeyboardInput();
  keys.key("KeyW", true, false, 1);
  keys.key("KeyD", true, false, 2);
  keys.clear(9);
  // Letting go of both keys at once is one change.
  expect([keys.held, keys.presses, keys.releases, keys.changedAt, keys.changes]).toEqual([0, 2, 2, 9, 3]);
  expect(keys.word(0)).toBe(0x0100_0001);
  // Cleared twice, or with nothing held, changes nothing; the key-ups that still come are nothing either.
  keys.clear(10);
  keys.key("KeyW", false, false, 11);
  expect([keys.releases, keys.changedAt, keys.changes]).toEqual([2, 9, 3]);
});

test("in a text box a key that goes down is typing, and a key that comes up is still let go", () => {
  const keys = new KeyboardInput();
  // Typing "w" in a text box: no press, nothing held, and the text box keeps the event.
  expect(keys.key("KeyW", true, false, 1, true)).toBe(false);
  expect([keys.held, keys.presses, keys.changedAt, keys.changes]).toEqual([0, 0, 0, 0]);
  expect(keys.key("KeyW", false, false, 2, true)).toBe(false);
  expect([keys.held, keys.releases]).toEqual([0, 0]);
  // W held in play, then the focus moves into a text box and the key comes up there: let go, not stuck.
  expect(keys.key("KeyW", true, false, 3)).toBe(true);
  expect(keys.held).toBe(1);
  expect(keys.key("KeyW", false, false, 4, true)).toBe(false);
  expect([keys.held, keys.presses, keys.releases, keys.changedAt, keys.changes]).toEqual([0, 1, 1, 4, 2]);
});

// The sights (change-set 4d): the right mouse button is the aim, button 6, counted as a key's press is. The numbers
// are a pointer event's own: the right button is `button` 2 and `buttons` 2, the middle one `button` 1 and `buttons` 4.
test("the right button pressed on the picture is the aim: held bit 6 and one count, until an event no longer names it", () => {
  const keys = new KeyboardInput();
  keys.mouse(RIGHT_HELD, 10, RIGHT);
  expect([keys.held, aimCount(keys), keys.mouseHeld, keys.presses, keys.changedAt, keys.changes]).toEqual([AIM, 1, RIGHT_HELD, 1, 10, 1]);
  expect([...keys.pressesByButton].slice(4, 8)).toEqual([0, 0, 1, 0]);
  // Moves that still name it change nothing, and count nothing again.
  keys.mouse(RIGHT_HELD, 11);
  keys.mouse(RIGHT_HELD | FOURTH_HELD, 12, 3);
  expect([keys.held, aimCount(keys), keys.changedAt, keys.changes]).toEqual([AIM, 1, 10, 1]);
  // Its release: an event whose buttons no longer hold it.
  keys.mouse(FOURTH_HELD, 20);
  expect([keys.held, keys.mouseHeld, keys.releases, keys.changedAt, keys.changes]).toEqual([0, 0, 1, 20, 2]);
  // Pressed again, with W and Shift held: the keys and the button are one set of held bits and one row of counts.
  keys.key("KeyW", true, false, 30);
  keys.key("ShiftLeft", true, false, 31);
  keys.mouse(RIGHT_HELD, 32, RIGHT);
  expect([keys.held, aimCount(keys), keys.presses]).toEqual([AIM | (1 << 5) | 1, 2, 4]);
  expect(words(keys)).toEqual([0x0000_0001, 0x0002_0100, 0, 0]);
});

test("only its own press on the picture puts a mouse button down: one held from elsewhere, and every other button, do not", () => {
  const keys = new KeyboardInput();
  // The right button went down over the panel and is dragged over the picture: moves name it, no press was seen.
  keys.mouse(RIGHT_HELD, 1);
  keys.mouse(RIGHT_HELD, 2, -1);
  // Then the fifth and the middle button are pressed on the picture while it is still held.
  keys.mouse(RIGHT_HELD | FIFTH_HELD, 3, 4);
  keys.mouse(RIGHT_HELD | MIDDLE_HELD, 4, MIDDLE);
  // A press that names the right button without holding it, and one of a button no row has.
  keys.mouse(0, 5, RIGHT);
  keys.mouse(FOURTH_HELD, 6, 3);
  // `buttons` 4 is the middle button, not the right one (whose `button` is 2): the two numberings are not one.
  keys.mouse(MIDDLE_HELD, 7, RIGHT);
  // The left button held from elsewhere, and a press that names it without holding it: no fire.
  keys.mouse(LEFT_HELD, 8);
  keys.mouse(0, 9, LEFT);
  expect([keys.held, keys.mouseHeld, keys.presses, keys.changes]).toEqual([0, 0, 0, 0]);
});

// The trigger (Shoot's first half): the left mouse button is fire, button 7, counted as the aim is. A pointer event
// numbers it `button` 0 and `buttons` 1.
test("the left button pressed on the picture is fire: held bit 7 and one count, beside the aim in either order, each let go alone", () => {
  const keys = new KeyboardInput();
  keys.mouse(LEFT_HELD, 10, LEFT);
  expect([keys.held, fireCount(keys), keys.mouseHeld, keys.presses, keys.changedAt, keys.changes]).toEqual([FIRE, 1, LEFT_HELD, 1, 10, 1]);
  expect([...keys.pressesByButton].slice(4, 8)).toEqual([0, 0, 0, 1]);
  // The aim pressed while fire is held, then fire let go alone: the aim stays.
  keys.mouse(LEFT_HELD | RIGHT_HELD, 11, RIGHT);
  expect([keys.held, aimCount(keys), fireCount(keys)]).toEqual([FIRE | AIM, 1, 1]);
  keys.mouse(RIGHT_HELD, 12);
  expect([keys.held, keys.mouseHeld, keys.releases]).toEqual([AIM, RIGHT_HELD, 1]);
  // Fire pressed while the aim is held: a count of its own, the aim's stays. Then the aim let go alone.
  keys.mouse(RIGHT_HELD | LEFT_HELD, 13, LEFT);
  expect([keys.held, aimCount(keys), fireCount(keys)]).toEqual([AIM | FIRE, 1, 2]);
  keys.mouse(LEFT_HELD, 14);
  expect([keys.held, keys.mouseHeld, fireCount(keys), keys.releases]).toEqual([FIRE, LEFT_HELD, 2, 2]);
  // Losing the focus lets it go, and the button still down in the hand is no press. Its counts are the post's
  // second word's fourth byte, the aim's the third.
  keys.clear(20);
  keys.mouse(LEFT_HELD, 21);
  expect([keys.held, keys.mouseHeld, keys.presses, keys.releases]).toEqual([0, 0, 3, 3]);
  expect(words(keys)).toEqual([0, 0x0201_0000, 0, 0]);
});

test("the aim and the camera's turn in one hand: the middle button going down or up, in either order, leaves the aim as it is", () => {
  const keys = new KeyboardInput();
  // The aim first, then the turn's button down and up: both arrive as moves that name the middle button.
  keys.mouse(RIGHT_HELD, 1, RIGHT);
  keys.mouse(RIGHT_HELD | MIDDLE_HELD, 2, MIDDLE);
  keys.mouse(RIGHT_HELD, 3, MIDDLE);
  expect([keys.held, aimCount(keys), keys.changes]).toEqual([AIM, 1, 1]);
  keys.mouse(0, 4, RIGHT);
  // The turn first, then the aim pressed during it; the aim let go while the middle button stays held.
  keys.mouse(MIDDLE_HELD, 5, MIDDLE);
  expect(keys.held).toBe(0);
  keys.mouse(MIDDLE_HELD | RIGHT_HELD, 6, RIGHT);
  expect([keys.held, aimCount(keys)]).toEqual([AIM, 2]);
  keys.mouse(MIDDLE_HELD, 7, RIGHT);
  expect([keys.held, keys.mouseHeld, keys.releases, keys.changedAt]).toEqual([0, 0, 2, 7]);
});

test("losing the focus lets go of the aim with the keys, and a cancelled pointer of the aim alone", () => {
  const keys = new KeyboardInput();
  keys.key("KeyD", true, false, 1);
  keys.mouse(RIGHT_HELD, 2, RIGHT);
  // The pointer is cancelled: no button is held any more, the key still is.
  keys.mouse(0, 3);
  expect([keys.held, keys.mouseHeld, keys.releases]).toEqual([1 << 3, 0, 1]);
  keys.mouse(RIGHT_HELD, 4, RIGHT);
  keys.clear(9);
  expect([keys.held, keys.mouseHeld, keys.presses, keys.releases, keys.changedAt]).toEqual([0, 0, 3, 3, 9]);
  // The button is still down in the hand: the moves that name it are no press, as a held key's repeats are none.
  keys.mouse(RIGHT_HELD, 10);
  expect([keys.held, aimCount(keys)]).toEqual([0, 2]);
});

test("a button's count wraps at 256", () => {
  const keys = new KeyboardInput();
  for (let tap = 1; tap <= 600; tap += 1) {
    keys.key("KeyA", true, false, tap);
    keys.key("KeyA", false, false, tap);
    expect(keys.word(0)).toBe((tap % 256) << 8);
  }
  expect([keys.presses, keys.releases]).toEqual([600, 600]);
});
