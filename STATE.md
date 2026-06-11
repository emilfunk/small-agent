# STATE

## 2026-06-11

- Created `small-agent` as a minimal npm CLI wrapper around `@rhobot-dev/rho`.
- Added `small-agent` and `small` binaries that forward commands to rho while providing wrapper-level help/version output.
- Added README, MIT license, npm metadata, lockfile, and gitignore for GitHub/npm readiness.
- Verified with `npm test` and `node cli/small-agent.mjs --help`.

Next:
- Push to GitHub as `emilfunk/small-agent`.
- Optionally publish to npm with `npm publish` after confirming package name availability.
