// The end of play (EDITOR_V2.md section 8, L2 and E3; route (b); his PLAY-TAB keep): the match lives in the play tab, so
// closing the tab ends it, the game's Worker and every listener of its start with it, and the tool's page is in front
// again as he left it (open.ts reads the tab's `closed`). No key ends play (E3, a default for his veto): a key would
// meet the game's own uses of it, Escape's first (the camera panel's edit box drops its text on Escape,
// camera/panel.ts:177). The other choice, Escape closing the play tab unless a box has the focus, stands for his veto.
// Closing the tab by hand is the way, and a development build's play tab hands the browser test this call (main.ts).

/** Ends play: closes the play tab, which a script may close because the tool's page opened it. */
export function endPlay(win: { close(): void }): void {
  win.close();
}
