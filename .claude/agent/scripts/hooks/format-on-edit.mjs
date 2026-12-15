// PostToolUse hook (agent pipeline only, see .claude/agent/ci-settings.json):
// formats a source file under app/, e2e/ or test/ (or proxy.ts) with Prettier right after an agent
// edits it, so formatting never costs a CI-gate iteration. Never blocks the agent.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const FORMATTED_ROOTS = ["app", "e2e", "test"];
const FORMATTED_ROOT_FILES = ["proxy.ts", "proxy.test.ts"];
const FORMATTED_EXTENSIONS = [".ts", ".tsx", ".css", ".mjs"];

const readStdin = async () => {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
};

try {
  const payload = JSON.parse(await readStdin());
  const filePath = payload?.tool_input?.file_path;
  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

  if (typeof filePath === "string") {
    const relativePath = path.relative(projectDir, path.resolve(projectDir, filePath));
    const isInsideRoot =
      FORMATTED_ROOTS.includes(relativePath.split(path.sep)[0]) ||
      FORMATTED_ROOT_FILES.includes(relativePath);

    if (isInsideRoot && FORMATTED_EXTENSIONS.includes(path.extname(relativePath))) {
      const require = createRequire(path.join(projectDir, "package.json"));
      const prettierDir = path.dirname(require.resolve("prettier/package.json"));
      const prettierBin = path.join(prettierDir, "bin", "prettier.cjs");

      execFileSync(
        process.execPath,
        [prettierBin, "--write", "--log-level", "warn", relativePath],
        {
          cwd: projectDir,
          stdio: "ignore",
        }
      );
    }
  }
} catch {
  // Formatting is best effort: the CI gate catches whatever this misses.
}
