// The end of play (EDITOR_V2.md section 8, L2; route (b)): the match lives in the play tab, so closing the tab ends it,
// the game's Worker and every listener of its start with it, and the tool's page is back (open.ts reads the tab's
// `closed`). Until E3 no key calls this (Escape's clash with the camera panel's edit box, camera/panel.ts:177, is E3's):
// closing the tab by hand is the way, and a development build's play tab hands the browser test this call (main.ts).

/** Ends play: closes the play tab, which a script may close because the tool's page opened it. */
export function endPlay(win: { close(): void }): void {
  win.close();
}
