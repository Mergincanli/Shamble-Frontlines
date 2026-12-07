// The scene's unit tests (vitest). Vitest hands every stylesheet over as empty text unless its CSS switch takes the file
// in, a raw import too: style.test.ts reads economy.css as text, so that one file is taken in (its id, query and all).
import { defineConfig } from "vitest/config";

export default defineConfig({ test: { css: { include: [/\/economy\.css(?:\?|$)/] } } });
