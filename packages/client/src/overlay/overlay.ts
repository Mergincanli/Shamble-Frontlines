import "./dev.css";

/**
 * The development readout: a corner box with a few lines of text, the "Copy report" button and the "Replay lane-walk"
 * button. Development builds only; a production build never imports this file, nor the development tools' style
 * rules it brings with it (`dev.css`: the readout's and the key diagram's). Every text goes through `textContent` or
 * a form field's value.
 */
export class Overlay {
  readonly #text: HTMLPreElement;
  readonly #box: HTMLDivElement;
  readonly #replay: HTMLButtonElement;
  #replayAsked = false;
  #fallback: HTMLTextAreaElement | null = null;

  /** `makeReport` gives the copy report's text; `onReplay` starts the paced replay (the app shell fetches its files). */
  constructor(parent: HTMLElement, makeReport: () => string, onReplay: () => void) {
    const document = parent.ownerDocument;
    this.#box = document.createElement("div");
    this.#box.id = "overlay";
    this.#text = document.createElement("pre");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Copy report";
    button.addEventListener("click", () => {
      // The button gives the focus back, so the game's keys go on working after a click on it.
      button.blur();
      const report = makeReport();
      // The clipboard can be refused (no permission, no focus): then the text is shown to be copied by hand.
      navigator.clipboard.writeText(report).then(
        () => {
          button.textContent = "Copied";
        },
        () => this.#showFallback(report),
      );
    });
    // The paced replay: the committed lane recording runs in the match's place, at live pace, and the readout then
    // says whether its hashes were the recording's own. It can be asked for once the match runs, and once.
    this.#replay = document.createElement("button");
    this.#replay.type = "button";
    this.#replay.textContent = "Replay lane-walk";
    this.#replay.disabled = true;
    this.#replay.addEventListener("click", () => {
      this.#replay.blur();
      this.#replayAsked = true;
      this.#replay.disabled = true;
      onReplay();
    });
    this.#box.append(this.#text, button, this.#replay);
    parent.append(this.#box);
  }

  /** Replaces the readout's lines. The caller decides how often: a few times a second, not every frame. */
  update(lines: readonly string[]): void {
    this.#text.textContent = lines.join("\n");
  }

  /** Whether the replay can be asked for now: while the match runs. Once it was asked for, never again. */
  allowReplay(allowed: boolean): void {
    const off = this.#replayAsked || !allowed;
    if (this.#replay.disabled !== off) this.#replay.disabled = off;
  }

  #showFallback(report: string): void {
    if (this.#fallback === null) {
      this.#fallback = this.#box.ownerDocument.createElement("textarea");
      this.#fallback.readOnly = true;
      this.#box.append(this.#fallback);
    }
    this.#fallback.value = report;
    this.#fallback.select();
  }
}
