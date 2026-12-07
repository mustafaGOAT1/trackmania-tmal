// PreToolUse hook: stops Claude from editing generated or protected files.
// Exit code 2 blocks the tool call and shows the message to Claude.
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw); } catch { process.exit(0); }
  const file = String(input.tool_input?.file_path ?? input.tool_input?.notebook_path ?? "").replace(/\\/g, "/");
  if (!file) process.exit(0);

  const rules = [
    [/(^|\/)_site\//, "_site/ is build output. Edit the source under src/ and run `npm run build`."],
    [/(^|\/)node_modules\//, "node_modules/ is managed by npm. Change package.json and run `npm install`."],
    [/(^|\/)package-lock\.json$/, "package-lock.json is generated. Run `npm install` instead of editing it."],
    [/(^|\/)\.env(\.[^/]*)?$/, "Do not write secrets to .env files (only .env.example is allowed)."],
  ];
  if (/\.env\.example$/.test(file)) process.exit(0);
  for (const [re, msg] of rules) {
    if (re.test(file)) { console.error(`Blocked: ${msg}`); process.exit(2); }
  }
  process.exit(0);
});
