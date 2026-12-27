#!/usr/bin/env node
/**
 * The repository-wide gate, run locally: the same checks CI runs, in the same order, with
 * the first failure named. `bun run check` from the root is the whole command.
 *
 * It is not a substitute for an app's production build, the scratch-database migration
 * workflow or anything that needs a deployed host. See docs/development/testing.md.
 */
import { spawnSync } from "node:child_process";

const steps = [
  { workspace: "root", args: ["run", "format:check"] },
  { workspace: "packages/contracts", args: ["run", "--cwd", "packages/contracts", "build"] },
  { workspace: "apps/api", args: ["run", "--cwd", "apps/api", "typecheck"] },
  { workspace: "apps/api", args: ["run", "--cwd", "apps/api", "test"] },
  { workspace: "apps/admin", args: ["run", "--cwd", "apps/admin", "typecheck"] },
  { workspace: "apps/admin", args: ["run", "--cwd", "apps/admin", "test"] },
  { workspace: "apps/web-next", args: ["run", "--cwd", "apps/web-next", "typecheck"] },
  { workspace: "apps/web-next", args: ["run", "--cwd", "apps/web-next", "test"] },
];

const started = Date.now();

for (const step of steps) {
  const command = `bun ${step.args.join(" ")}`;
  process.stdout.write(`\n> ${step.workspace}: ${command}\n`);
  const result = spawnSync("bun", step.args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.error) {
    console.error(`\n${step.workspace} failed: ${command}`);
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`\n${step.workspace} failed: ${command}`);
    process.exit(result.status ?? 1);
  }
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`\nEvery check passed in ${seconds}s.`);
