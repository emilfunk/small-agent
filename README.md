# small-agent

A tiny founder-focused CLI wrapper around [`rho`](https://github.com/mikeyobrien/rho), an always-on personal AI agent with persistent memory, scheduled check-ins, and a local web UI.

Small-agent is aimed at solo founders who want a personal business operator for priorities, follow-ups, decisions, SOPs, and weekly execution.

## Install

```bash
npm install -g small-agent
```

## Use

```bash
small-agent init
small-agent sync
small-agent login
small-agent start
small-agent
```

`small-agent init` first initializes rho, then asks a required onboarding questionnaire. Your answers create a tailored workspace in `~/.rho/`:

- `small-agent-founder-profile.md`
- `small-agent-heartbeat-prompt.txt`
- founder/business seed memories in `brain/brain.jsonl`

Re-run onboarding later with:

```bash
small-agent onboard --force
```

`small-agent` forwards other commands to the upstream `rho` CLI. The shorter alias `small` is also installed:

```bash
small status
small web --open
```

## Notes

- Requires Node.js 18+, `git`, and `tmux`.
- This is a wrapper, not a fork. Agent behavior comes from `@rhobot-dev/rho`.
- Upstream rho currently stores its config and memory under `~/.rho/`.
- For unattended setup, use `small-agent init --no-onboarding`, then run `small-agent onboard` in a terminal later.

## Development

```bash
npm install
npm test
```

## Publish to GitHub

```bash
git init
git add .
git commit -m "Initial small-agent wrapper"
gh repo create emilfunk/small-agent --public --source=. --remote=origin --push
```

## License

MIT
