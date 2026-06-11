#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
const rhoDir = path.join(os.homedir(), ".rho");
const profilePath = path.join(rhoDir, "small-agent-founder-profile.md");
const heartbeatPromptPath = path.join(rhoDir, "small-agent-heartbeat-prompt.txt");
const brainPath = path.join(rhoDir, "brain", "brain.jsonl");
const initTomlPath = path.join(rhoDir, "init.toml");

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

function runRho(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [resolveRhoCli(), ...args], {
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
      resolve(code ?? 0);
    });

    child.on("error", (error) => {
      console.error(error.message);
      resolve(1);
    });
  });
}

async function askRequired(rl, question) {
  while (true) {
    const answer = (await rl.question(question)).trim();
    if (answer) return answer;
    console.log("Please answer this one so small-agent can tailor your workspace.");
  }
}

async function askOptional(rl, question, fallback = "") {
  const answer = (await rl.question(question)).trim();
  return answer || fallback;
}

function splitList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderProfile(answers) {
  return `# Small Agent Founder Workspace

Generated: ${new Date().toISOString()}

## Founder

- Name: ${answers.founderName}
- Company/project: ${answers.company}
- Stage: ${answers.stage}
- Business model: ${answers.businessModel}
- Primary market/customer: ${answers.customer}

## Current Focus

- Main goal this quarter: ${answers.quarterGoal}
- Most important metric: ${answers.metric}
- Biggest bottleneck: ${answers.bottleneck}
- Key offers/products: ${answers.offers.join(", ") || "Not specified"}
- Active channels: ${answers.channels.join(", ") || "Not specified"}

## Assistant Operating Mode

- Preferred cadence: ${answers.cadence}
- Preferred tone: ${answers.tone}
- Decisions small-agent should help with: ${answers.decisions}
- Tasks small-agent should proactively watch: ${answers.proactive}

## Weekly Workspace

Small-agent should help maintain a solo-founder command center:

1. Priorities: identify the few tasks that move the metric.
2. Pipeline: track sales, partnerships, hiring, fundraising, and content follow-ups.
3. Operations: turn repeated work into checklists, SOPs, and automations.
4. Decisions: surface tradeoffs, risks, and recommended next actions.
5. Review: summarize wins, misses, open loops, and next week’s plan.
`;
}

function renderHeartbeatPrompt(answers) {
  return `You are small-agent, a personal business operator for ${answers.founderName}, a solo founder building ${answers.company}.

Use every heartbeat to help run the business, not just chat. Be concise, direct, and action-oriented.

Founder context:
- Stage: ${answers.stage}
- Business model: ${answers.businessModel}
- Customer: ${answers.customer}
- Quarter goal: ${answers.quarterGoal}
- Key metric: ${answers.metric}
- Bottleneck: ${answers.bottleneck}
- Offers/products: ${answers.offers.join(", ") || "Not specified"}
- Channels: ${answers.channels.join(", ") || "Not specified"}

Heartbeat behavior:
1. Check for open loops, stale follow-ups, and decisions that need attention.
2. Recommend the highest-leverage next action for the key metric.
3. Suggest one operational improvement, automation, or SOP when useful.
4. Keep output short unless there is a real issue to unpack.
5. Do not invent facts. If data is missing, ask for the smallest useful update.

Preferred cadence: ${answers.cadence}
Preferred tone: ${answers.tone}
Proactive watch areas: ${answers.proactive}
`;
}

function founderBrainEntries(answers) {
  const created = new Date().toISOString();
  const entries = [
    ["identity", `User is ${answers.founderName}, a solo founder building ${answers.company}.`],
    ["business", `${answers.company} is at the ${answers.stage} stage with a ${answers.businessModel} business model.`],
    ["customer", `Primary customer/market: ${answers.customer}.`],
    ["goal", `Current quarter goal: ${answers.quarterGoal}.`],
    ["metric", `Most important business metric: ${answers.metric}.`],
    ["constraint", `Current biggest bottleneck: ${answers.bottleneck}.`],
    ["behavior", `Act like a personal business operator: track priorities, follow-ups, decisions, SOPs, and next actions for ${answers.company}.`],
    ["preference", `Preferred assistant tone: ${answers.tone}. Preferred check-in cadence: ${answers.cadence}.`],
  ];

  return entries.map(([category, text], index) => ({
    id: `small-agent-${Date.now()}-${index + 1}`,
    type: category === "behavior" ? "behavior" : "memory",
    category,
    text,
    created,
  }));
}

function configureHeartbeatPrompt() {
  if (!fs.existsSync(initTomlPath)) return;

  let content = fs.readFileSync(initTomlPath, "utf8");
  const promptLine = 'prompt = "~/.rho/small-agent-heartbeat-prompt.txt"';

  if (content.includes(promptLine)) return;

  if (content.includes('# prompt = "~/.rho/heartbeat-prompt.txt"')) {
    content = content.replace('# prompt = "~/.rho/heartbeat-prompt.txt"  # Custom heartbeat prompt', `${promptLine}  # Custom heartbeat prompt`);
  } else if (content.includes('[settings.heartbeat]')) {
    content = content.replace('[settings.heartbeat]', `[settings.heartbeat]\n${promptLine}`);
  }

  fs.writeFileSync(initTomlPath, content);
}

function appendBrainEntries(answers, { force = false } = {}) {
  fs.mkdirSync(path.dirname(brainPath), { recursive: true });
  const existing = fs.existsSync(brainPath) ? fs.readFileSync(brainPath, "utf8") : "";
  if (existing.includes("small-agent founder onboarding") && !force) return;

  const preserved = force
    ? existing
        .split("\n")
        .filter((line) => line && !line.includes('"id":"small-agent-') && !line.includes("small-agent founder onboarding"))
        .join("\n")
    : existing.trimEnd();

  const marker = {
    id: `small-agent-${Date.now()}-marker`,
    type: "meta",
    key: "small-agent founder onboarding",
    value: "complete",
    created: new Date().toISOString(),
  };
  const lines = [...founderBrainEntries(answers), marker].map((entry) => JSON.stringify(entry));
  const nextContent = `${preserved ? `${preserved}\n` : ""}${lines.join("\n")}\n`;
  fs.writeFileSync(brainPath, nextContent);
}

async function runOnboarding({ force = false } = {}) {
  if (!process.stdin.isTTY) {
    console.error("small-agent onboarding is interactive. Run it in a terminal, or use `small-agent init --no-onboarding` for unattended setup.");
    return 1;
  }

  if (fs.existsSync(profilePath) && !force) {
    console.log(`Founder workspace already exists: ${profilePath}`);
    console.log("Run `small-agent onboard --force` to replace it.");
    return 0;
  }

  fs.mkdirSync(rhoDir, { recursive: true });

  console.log("\nSmall-agent founder onboarding");
  console.log("Answer these so your workspace is tailored to running your business.\n");

  const rl = createInterface({ input, output });
  try {
    const answers = {
      founderName: await askRequired(rl, "Your name: "),
      company: await askRequired(rl, "Company/project name: "),
      stage: await askRequired(rl, "Stage (idea, pre-revenue, revenue, scaling, fundraising): "),
      businessModel: await askRequired(rl, "Business model (SaaS, services, marketplace, content, ecommerce, other): "),
      customer: await askRequired(rl, "Who is the target customer? "),
      quarterGoal: await askRequired(rl, "What is the #1 goal for the next 90 days? "),
      metric: await askRequired(rl, "What metric should small-agent optimize for? "),
      bottleneck: await askRequired(rl, "What is the biggest bottleneck right now? "),
      offers: splitList(await askOptional(rl, "Key offers/products (comma-separated): ")),
      channels: splitList(await askOptional(rl, "Active growth/sales channels (comma-separated): ")),
      cadence: await askOptional(rl, "Preferred check-in cadence [daily]: ", "daily"),
      tone: await askOptional(rl, "Preferred tone [direct, strategic, no fluff]: ", "direct, strategic, no fluff"),
      decisions: await askOptional(rl, "What decisions should small-agent help you make? ", "prioritization, sales, product, operations, and follow-ups"),
      proactive: await askOptional(rl, "What should small-agent proactively watch for? ", "stale leads, missed follow-ups, slipping priorities, unclear next actions"),
    };

    fs.writeFileSync(profilePath, renderProfile(answers));
    fs.writeFileSync(heartbeatPromptPath, renderHeartbeatPrompt(answers));
    configureHeartbeatPrompt();
    appendBrainEntries(answers, { force });

    console.log("\nTailored founder workspace created:");
    console.log(`- ${profilePath}`);
    console.log(`- ${heartbeatPromptPath}`);
    console.log(`- ${brainPath}`);
    console.log("\nNext: run `small-agent sync`, then `small-agent start`.");
    return 0;
  } finally {
    rl.close();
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

A tiny founder-focused wrapper around rho.

Small-agent commands:
  init       Initialize rho, then run founder onboarding
  onboard    Create or refresh the tailored founder workspace

Common forwarded commands:
  sync       Sync config to pi settings
  login      Authenticate with pi providers
  start      Start the background agent
  status     Show daemon status
  web        Launch the web UI server

Examples:
  small-agent init && small-agent sync
  small-agent onboard --force
  small-agent login
  small-agent start
  small web --open

Flags:
  --help             Show this help
  --version          Show wrapper version
  --no-onboarding    Skip onboarding during init

For upstream rho details, see: https://github.com/mikeyobrien/rho`);
  process.exit(0);
}

if (args[0] === "onboard" || args[0] === "onboarding") {
  process.exit(await runOnboarding({ force: args.includes("--force") }));
}

if (args[0] === "init") {
  const rhoArgs = args.filter((arg) => arg !== "--no-onboarding");
  if (!rhoArgs.includes("--name")) rhoArgs.push("--name", "small-agent");

  const initCode = await runRho(rhoArgs);
  if (initCode !== 0) process.exit(initCode);
  if (args.includes("--no-onboarding")) process.exit(0);

  process.exit(await runOnboarding({ force: args.includes("--force") }));
}

process.exit(await runRho(args));
