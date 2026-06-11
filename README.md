# small-agent

A tiny CLI wrapper around [`rho`](https://github.com/mikeyobrien/rho), an always-on personal AI agent with persistent memory, scheduled check-ins, and a local web UI.

## Install

```bash
npm install -g small-agent
```

## Use

```bash
small-agent init && small-agent sync
small-agent login
small-agent start
small-agent
```

`small-agent` forwards commands to the upstream `rho` CLI. The shorter alias `small` is also installed:

```bash
small status
small web --open
```

## Notes

- Requires Node.js 18+, `git`, and `tmux`.
- This is a wrapper, not a fork. Agent behavior comes from `@rhobot-dev/rho`.
- Upstream rho currently stores its config and memory under `~/.rho/`.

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
