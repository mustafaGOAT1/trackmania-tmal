// PostToolUse hook: after an edit to site copy or data, run the data validator
// (en/ar key parity, no em dashes, no empty strings, results/maps fields).
// Exit code 2 sends the errors back to Claude so it fixes them straight away.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw); } catch { process.exit(0); }
  const file = String(input.tool_input?.file_path ?? "").replace(/\\/g, "/");
  if (!/src\/_data\/(i18n\/[^/]+\.json|results\.json|maps\.json)$/.test(file)) process.exit(0);

  const root = resolve(fileURLToPath(import.meta.url), "../../..");
  const r = spawnSync(process.execPath, ["scripts/validate-data.mjs"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`Data check failed after editing ${file}:\n${r.stderr || r.stdout}`);
    process.exit(2);
  }
  process.exit(0);
});
