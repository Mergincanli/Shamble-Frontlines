// The level tool's page (EDITOR_V2.md section 8, L1): for now a stub that marks the page as the tool's and says that
// it runs; lane 3 builds the tool on it (E1 to E4). A development build writes it beside the player's page, a
// production build never (packages/client/scripts/build.mjs, and the tool's checks in build-checks.mjs). Text is set
// as text, never as markup.

/** The tool's mark on its page. The build checks look for it in the built files (build-checks.mjs, `TOOL_MARK`). */
export const TOOL_MARK = "shamble-level-tool";

document.documentElement.dataset["tool"] = TOOL_MARK;
const notice = document.getElementById("notice");
if (notice !== null) notice.hidden = true;
const status = document.getElementById("status");
if (status !== null) status.textContent = "The level tool's page runs. The tool itself comes next.";
