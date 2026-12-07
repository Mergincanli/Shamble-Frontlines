// The economy scene's action key: E held down holds at a building's core (the rules build a repair bot there when the
// hold has lasted the table's time). The key's own repeats send nothing, and the window losing focus lets it go, so a
// key held while the page is left behind never stays down.

/** The action key, by its place on the keyboard (`KeyboardEvent.code`), whatever letter the layout prints on it. */
export const HOLD_CODE = "KeyE";

/** Wires the action key on `target` (the window): `send(true)` once when E goes down, `send(false)` when it comes up or
 * the window loses focus. Returns its detach. */
export function holdKey(target: EventTarget, send: (on: boolean) => void): () => void {
  let down = false;
  const letGo = () => {
    if (!down) return;
    down = false;
    send(false);
  };
  const press = (event: Event) => {
    const key = event as KeyboardEvent;
    if (key.code !== HOLD_CODE || key.repeat || down) return;
    down = true;
    send(true);
  };
  const release = (event: Event) => {
    if ((event as KeyboardEvent).code === HOLD_CODE) letGo();
  };
  target.addEventListener("keydown", press);
  target.addEventListener("keyup", release);
  target.addEventListener("blur", letGo);
  return () => {
    target.removeEventListener("keydown", press);
    target.removeEventListener("keyup", release);
    target.removeEventListener("blur", letGo);
  };
}
