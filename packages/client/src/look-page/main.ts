// The look test page (EARLY-LOOK (a)): for now a stub that marks the page as the look page and says that it runs;
// lane 2 builds the page on it. A development build writes it beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the look page's checks in build-checks.mjs). Text is set as text.

/** The look page's mark on its page. The build checks look for it in the built files (build-checks.mjs, `LOOK_MARK`). */
export const LOOK_MARK = "shamble-look-page";

document.documentElement.dataset["look"] = LOOK_MARK;
const notice = document.getElementById("notice");
if (notice !== null) notice.hidden = true;
const status = document.getElementById("status");
if (status !== null) status.textContent = "The look test page runs. Its pictures come next.";
