#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: ./scripts/run_job.sh <service_name> [extra args...]"
  exit 1
fi

SERVICE="$1"
shift || true

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

docker compose -f docker-compose.dev.yml run --rm "$SERVICE" "$@"
