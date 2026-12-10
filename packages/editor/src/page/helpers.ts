// The helpers, under the inspector's numbers in its aside (EDITOR_V2.md section 8, E4b): the sketch underlay's controls, a
// "Choose image" button that opens the browser's own file chooser, its file input hidden. The input's value is cleared after
// each choice, so the same file chosen again is read again. Made with DOM calls, every text set as text, styled by classes
// from tool.css alone.

/** What the helpers ask of the page. */
export interface HelpersHost {
  /** A file he chose for the sketch. */
  chooseSketch(file: File): void;
}

/** The helpers on the page: built once, under what the inspector built in the same aside. */
export class Helpers {
  constructor(root: HTMLElement, host: HelpersHost) {
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] => {
      const element = root.ownerDocument.createElement(tag);
      if (className !== "") element.className = className;
      if (text !== "") element.textContent = text;
      return element;
    };
    const section = make("section", "helpers");
    section.setAttribute("aria-label", "Sketch underlay");
    const file = make("input");
    file.type = "file";
    file.accept = "image/png,image/jpeg";
    file.name = "sketch-file";
    file.hidden = true;
    file.setAttribute("aria-label", "The sketch's file");
    const choose = make("button", "", "Choose image");
    choose.type = "button";
    choose.title = "A PNG or a JPEG under the plan view, to draw over; never saved";
    choose.addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const chosen = file.files?.[0];
      file.value = "";
      if (chosen !== undefined) host.chooseSketch(chosen);
    });
    section.append(make("h2", "helpers-title", "Sketch underlay"), choose, file);
    root.append(section);
  }
}
