#!/usr/bin/env bash
set -euo pipefail

# Invoked by a systemd timer. The secret must live outside Git.
: "${INTERNAL_API_SECRET:?Configure INTERNAL_API_SECRET}"
DEMO_WORKER_URL="${DEMO_WORKER_URL:-http://127.0.0.1:3000/api/internal/demo/cleanup}"

curl --fail-with-body --silent --show-error \
  --connect-timeout 10 --max-time 120 \
  --request POST \
  --header "Authorization: Bearer ${INTERNAL_API_SECRET}" \
  "${DEMO_WORKER_URL}"
