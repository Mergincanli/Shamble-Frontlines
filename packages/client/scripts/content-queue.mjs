// The development server's runs of the content tool, one at a time (vite.config.mjs, `contentPlugin`). The tool writes
// its bundle through one new file that must not be there yet (crates/devtools, `replace_plain`), so of two runs at
// once one would fail, and a good save would read as refused. Both askers stand in this one line: the page's ask for
// `/content.json`, and the watcher's word that a content file was saved.

/** How long the watcher waits for a save to be over: editors write a file in several steps. */
const SETTLE_MS = 100;
/** The most of the tool's words that is passed on. */
export const WORDS_MAX = 2_000;

/**
 * @typedef {{ ok: boolean, words: string, bytes?: Uint8Array }} Answer whether the tool took the content; its words
 *   when it did not; the bundle when it did
 * @param {() => Promise<Answer>} run one run of the tool
 * @param {(saved: { ok: boolean, words: string }) => void} tell what a save came to
 */
export function contentQueue(run, tell) {
  /** @type {Promise<unknown>} */
  let last = Promise.resolve();
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  let waiting = false;
  /** @param {() => void} [begun] @returns {Promise<Answer>} */
  const ask = (begun) => {
    const answer = last
      .then(() => {
        begun?.();
        return run();
      })
      .catch((error) => ({ ok: false, words: error instanceof Error ? error.message : String(error) }))
      .then((given) => {
        if (!given.ok) console.error(`the dev server's content: ${given.words}`);
        return { ...given, words: given.words.trim().slice(0, WORDS_MAX) };
      });
    last = answer;
    return answer;
  };
  return {
    /** The page's ask: its own run, after those before it. */
    ask: () => ask(),
    /** A content file was saved: one run once the saving is over, and none more while one waits to begin. */
    saved() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (waiting) return;
        waiting = true;
        ask(() => {
          waiting = false;
        }).then(({ ok, words }) => tell({ ok, words }));
      }, SETTLE_MS);
    },
    /** The server closes: no run begins for a save it heard last. */
    close: () => clearTimeout(timer),
  };
}
