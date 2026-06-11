#!/usr/bin/env bash
set -euo pipefail

PACKAGE_URL="${SMALL_AGENT_PACKAGE:-https://github.com/emilfunk/small-agent/archive/refs/heads/main.tar.gz}"
REQUIRED_NODE_MAJOR=18

info() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
success() { printf '\033[1;32m✓\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m!\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✗\033[0m %s\n' "$*" >&2; exit 1; }

command_exists() { command -v "$1" >/dev/null 2>&1; }

node_major() {
  node -p "Number(process.versions.node.split('.')[0])" 2>/dev/null || printf '0'
}

install_node_with_volta() {
  info "Installing Node.js with Volta"
  curl -fsSL https://get.volta.sh | bash

  export VOLTA_HOME="${VOLTA_HOME:-$HOME/.volta}"
  export PATH="$VOLTA_HOME/bin:$PATH"

  command_exists volta || fail "Volta installed, but was not found on PATH. Close and reopen Terminal, then run this installer again."
  volta install node@lts npm
}

ensure_node() {
  if command_exists node && command_exists npm && [ "$(node_major)" -ge "$REQUIRED_NODE_MAJOR" ]; then
    success "Node.js $(node --version) found"
    return
  fi

  if ! command_exists curl; then
    fail "curl is required. Please install curl or install Node.js 18+ from https://nodejs.org/ and run this again."
  fi

  warn "Node.js ${REQUIRED_NODE_MAJOR}+ was not found."
  install_node_with_volta

  command_exists node || fail "Node.js install failed. Install Node.js 18+ from https://nodejs.org/ and run this again."
  command_exists npm || fail "npm install failed. Install Node.js 18+ from https://nodejs.org/ and run this again."
  [ "$(node_major)" -ge "$REQUIRED_NODE_MAJOR" ] || fail "Node.js $(node --version) is too old. Need Node.js ${REQUIRED_NODE_MAJOR}+."

  success "Node.js $(node --version) ready"
}

ensure_tmux() {
  if command_exists tmux; then
    success "tmux $(tmux -V | awk '{print $2}') found"
    return
  fi

  warn "tmux was not found. small-agent uses rho, which needs tmux for background sessions."

  if command_exists brew; then
    info "Installing tmux with Homebrew"
    brew install tmux
  elif command_exists apt-get && command_exists sudo; then
    info "Installing tmux with apt"
    sudo apt-get update
    sudo apt-get install -y tmux
  else
    warn "Could not install tmux automatically. If small-agent start fails, install tmux and run this installer again."
    return
  fi

  command_exists tmux || fail "tmux install failed. Please install tmux, then run this installer again."
  success "tmux $(tmux -V | awk '{print $2}') ready"
}

install_small_agent() {
  info "Installing small-agent"
  npm install -g "$PACKAGE_URL"
}

verify_install() {
  command_exists small-agent || fail "small-agent was installed, but the command is not on PATH. Close and reopen Terminal, then try: small-agent --version"
  success "small-agent $(small-agent --version) installed"

  printf '\nNext step:\n'
  printf '  small-agent init\n\n'
}

main() {
  printf '\nsmall-agent installer\n\n'
  ensure_node
  ensure_tmux
  install_small_agent
  verify_install
}

main "$@"
