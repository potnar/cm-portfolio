#!/usr/bin/env node
// PostToolUse hook: runs Prettier on a TypeScript or CSS file under src/ that Claude just wrote or edited.
// Exits 0 when the file was formatted or is out of scope, and 2 to show a Prettier error to Claude.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

let raw = "";
for await (const chunk of process.stdin) raw += chunk;
let filePath;
try {
  filePath = JSON.parse(raw.trim() || "{}").tool_input?.file_path;
} catch {
  process.exit(0);
}
if (!filePath) process.exit(0);

const rel = path
  .relative(root, path.resolve(root, filePath))
  .split(path.sep)
  .join("/");
// The character set keeps the path safe to pass through a shell on Windows.
if (!/^src\/[\w./@-]+\.(ts|tsx|css)$/.test(rel)) process.exit(0);

const args = [
  "--yes",
  "prettier@3",
  "--no-color",
  "--end-of-line",
  "auto",
  "--write",
  rel,
];
const options = { cwd: root, encoding: "utf8" };
// npx is a .cmd shim on Windows, which only runs through a shell.
const result =
  process.platform === "win32"
    ? spawnSync(`npx ${args.join(" ")}`, { ...options, shell: true })
    : spawnSync("npx", args, options);

if (result.status !== 0) {
  const detail =
    result.stderr || result.stdout || result.error?.message || "unknown error";
  process.stderr.write(`Prettier could not format ${rel}:\n${detail}`);
  process.exit(2);
}
