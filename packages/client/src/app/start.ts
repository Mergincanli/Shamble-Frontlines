// The level tool's one door to the game's start (`@shamble/client/start` in packages/client/package.json; PLAY-ROUTE:
// no copied start-up code): the very start the player's page runs (`boot.ts`), which the tool's play tab calls on the
// bundle the tool hands it, judged by `contentInHand`. The player's page never imports this file: `main.ts` imports
// `boot.ts`. The client's own stylesheet comes with it, so the play tab draws as the player's page does.
import "../styles.css";

export { startGame } from "./boot.ts";
export { contentInHand, type ContentSource, type FetchedContent } from "./content.ts";
