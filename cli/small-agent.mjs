#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));

function resolveRhoCli() {
  try {
    const packageJsonPath = require.resolve("@rhobot-dev/rho/package.json");
    return path.join(path.dirname(packageJsonPath), "cli", "rho.mjs");
  } catch (error) {
    console.error("small-agent could not find @rhobot-dev/rho.");
    console.error("Try reinstalling with: npm install -g small-agent");
    process.exit(1);
  }
}

const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  console.log(packageJson.version);
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  console.log(`small-agent v${packageJson.version}

Usage: small-agent [command] [options]
       small [command] [options]

A tiny wrapper around rho. Commands are forwarded to the upstream rho CLI.

Common commands:
  init       Initialize agent config
  sync       Sync config to pi settings
  login      Authenticate with pi providers
  start      Start the background agent
  status     Show daemon status
  web        Launch the web UI server

Examples:
  small-agent init && small-agent sync
  small-agent login
  small-agent start
  small-agent
  small web --open

Flags:
  --help       Show this help
  --version    Show wrapper version

For full upstream command details, see: https://github.com/mikeyobrien/rho`);
  process.exit(0);
}

const rhoCli = resolveRhoCli();
const child = spawn(process.execPath, [rhoCli, ...args], {
  stdio: "inherit",
  env: {
    ...process.env,
    SMALL_AGENT_WRAPPER: "1",
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

child.on("error", (error) => {
  console.error(error.message);
  process.exit(1);
});
