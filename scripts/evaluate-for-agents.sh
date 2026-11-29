#!/usr/bin/env bash
# Prints a compact repo health report for humans and other agents.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== AirWise AI evaluation $(date -u +"%Y-%m-%dT%H:%M:%SZ") ==="
echo

run_step() {
  local name="$1"
  shift
  printf '[%s] ' "$name"
  if "$@" >/tmp/airwise-eval.log 2>&1; then
    echo "OK"
  else
    echo "FAILED (see below)"
    tail -20 /tmp/airwise-eval.log
    return 1
  fi
}

run_step "eslint" pnpm lint
run_step "tsc" pnpm typecheck
run_step "vitest" pnpm test
run_step "next build" pnpm build

echo
echo "=== Structural map ==="
echo "Dashboard: components/dashboard/airwise-dashboard.tsx"
echo "Data: lib/data/live-reading.ts → app/api/air-quality/route.ts"
echo "Agent guide: .cursor/rules/airwise-evaluation.mdc"
echo
echo "OK — code is evaluable."