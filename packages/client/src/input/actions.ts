/**
 * The page's keys and mouse buttons, in one table of named actions (change-set 4d, the sights; his note of 30
 * November on a controller after Slice 1). What reads the input reads an action: the keyboard's held bits, the move
 * and the camera's turn take their keys and buttons from here, so a third kind of row can be added later without
 * touching them. Today's rows only: nothing here rebinds, and nothing reads a controller.
 */

/**
 * The game's actions, in the order of their bits in what the page posts. The last six are the simulation's own
 * buttons (`sim::BUTTON_JUMP` 4, `BUTTON_SPRINT` 5, `BUTTON_AIM` 6, `BUTTON_FIRE` 7, `BUTTON_RELOAD` 8,
 * `BUTTON_SWAP` 9): the actions' test reads them from the source.
 */
export const ACTIONS = ["forward", "left", "back", "right", "jump", "sprint", "aim", "fire", "reload", "swap"] as const;
export type Action = (typeof ACTIONS)[number];

/** The page's own actions: nothing of them is posted. */
export const PAGE_ACTIONS = ["turn"] as const;
export type PageAction = (typeof PAGE_ACTIONS)[number];

/**
 * One row: an action, the name its box has in the key diagram, and what it is bound to: a key by its place on the
 * board (`KeyboardEvent.code`) or a mouse button by its number (`MouseEvent.button`).
 */
export type Binding = { readonly action: Action | PageAction; readonly name: string } & ({ readonly key: string } | { readonly mouse: number });

/**
 * The table. Either Shift is the sprint. The aim is the right mouse button and no key (his ROWS-6-7); the camera
 * turns while the middle one is held (his CAM-TURN); fire is the left one and no key (Shoot's first half, "the
 * trigger"). R reloads, and in the band ends the reload. Q changes between his two guns.
 */
export const BINDINGS: readonly Binding[] = [
  { action: "forward", name: "W", key: "KeyW" },
  { action: "left", name: "A", key: "KeyA" },
  { action: "back", name: "S", key: "KeyS" },
  { action: "right", name: "D", key: "KeyD" },
  { action: "jump", name: "Space", key: "Space" },
  { action: "sprint", name: "Shift", key: "ShiftLeft" },
  { action: "sprint", name: "Shift", key: "ShiftRight" },
  { action: "aim", name: "RMB", mouse: 2 },
  { action: "fire", name: "LMB", mouse: 0 },
  { action: "reload", name: "R", key: "KeyR" },
  { action: "swap", name: "Q", key: "KeyQ" },
  { action: "turn", name: "MMB", mouse: 1 },
];

/** The buttons' names for the readout and the key diagram, in the actions' order: each action's first row's. */
export const BUTTON_NAMES: readonly string[] = ACTIONS.map((action) => BINDINGS.find((row) => row.action === action)?.name ?? action);

/** An action's bit in the held buttons the page posts. */
export function actionBit(action: Action): number {
  return 1 << ACTIONS.indexOf(action);
}

/**
 * A mouse button's bit in a pointer event's `buttons`, from its number as the event's `button`. The two do not
 * count alike: the middle button is `button` 1 and `buttons` 4, the right one `button` 2 and `buttons` 2.
 */
export function mouseHeld(button: number): number {
  return button === 1 ? 4 : button === 2 ? 2 : 1 << button;
}

/** The mouse button an action is bound to, as a pointer event's `button`; -1 when no row binds it to one. */
export function mouseOf(action: Action | PageAction): number {
  for (const row of BINDINGS) {
    if (row.action === action && "mouse" in row) return row.mouse;
  }
  return -1;
}
