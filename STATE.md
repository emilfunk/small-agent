# STATE

## 2026-06-11

- Created `small-agent` as a minimal npm CLI wrapper around `@rhobot-dev/rho`.
- Added `small-agent` and `small` binaries that forward commands to rho while providing wrapper-level help/version output.
- Added README, MIT license, npm metadata, lockfile, and gitignore for GitHub/npm readiness.
- Verified with `npm test` and `node cli/small-agent.mjs --help`.

Next:
- Optionally publish to npm with `npm publish` after confirming package name availability.
- If you want the upstream help text/config paths to say `small-agent` instead of `rho`/`~/.rho`, make a fork rather than a thin wrapper.

GitHub:
- Created and pushed `https://github.com/emilfunk/small-agent`.

## 2026-06-11 update

- Added required interactive founder onboarding after `small-agent init`.
- Added `small-agent onboard` / `small-agent onboarding` for re-running the questionnaire.
- Onboarding now writes a founder profile, custom heartbeat prompt, and seed brain memories under `~/.rho/`.
- Added `--no-onboarding` for unattended init and `onboard --force` to refresh the tailored workspace.
- Updated README and package description for solo-founder positioning.
- Verified with `npm test`, wrapper help, non-TTY onboarding failure path, and `npm pack --dry-run`.

## 2026-06-11 repo polish

- Added branded SVG banner at `assets/small-agent-banner.svg`.
- Reworked README into a polished GitHub landing page with badges, founder positioning, quick start, onboarding details, and command summary.
- Updated npm package description and keywords for discoverability.
- Verified with `npm test` and `npm pack --dry-run`.

## 2026-06-11 banner fix

- Rebuilt `assets/small-agent-banner.svg` with a split layout so the headline/subtitle no longer collide with the right-side card.
- Render-checked locally with Chrome headless at 1280x640 and verified `npm test`.
