/**
 * The development server's word on a saved content file (vite.config.mjs, `contentPlugin`), as one line of the readout.
 * Development builds only: a built page has no such server, and a production page does not hold this file. The running
 * match is told nothing: it plays on with the content it began with.
 */

/** The part of Vite's `import.meta.hot` this reads. */
interface Hot {
  on(event: string, heard: (saved: { readonly ok: boolean; readonly words: string }) => void): void;
}

/** The most of the tool's words the line shows: its first sentence names the file, the line and the field. */
const WORDS_SHOWN = 200;

/** `say` gets one line for each save, with the save's number: two good saves in a row must not read as one. */
export function watchContent(hot: Hot | undefined, say: (line: string) => void): void {
  let saves = 0;
  hot?.on("shamble:content", ({ ok, words }) => {
    saves += 1;
    const came = ok ? "content saved and taken: this match keeps the old, the game's next page load plays it" : `${(words.split("\n")[0] ?? "").slice(0, WORDS_SHOWN)} · the match plays on`;
    say(`save ${saves}: ${came}`);
  });
}
