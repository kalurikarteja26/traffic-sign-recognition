#!/usr/bin/env bash
# Automated deploy + health-check + rollback script for MyRoad Buddy
# Usage: ./scripts/deploy_and_rollback.sh <new_image_tag>
set -euo pipefail

NEW_TAG="${1:?Usage: deploy_and_rollback.sh <new_image_tag>}"
HEALTH_URL="${HEALTH_URL:-http://localhost:8080/api/health}"
PREV_TAG_FILE=".last_good_tag"

PREV_TAG=""
if [[ -f "$PREV_TAG_FILE" ]]; then
  PREV_TAG="$(cat "$PREV_TAG_FILE")"
fi

echo "[DEPLOY] Rolling out image tag: $NEW_TAG"
APP_IMAGE_TAG="$NEW_TAG" docker compose up -d --no-deps api-1 api-2

echo "[CHECK] Waiting for health check at $HEALTH_URL ..."
for i in $(seq 1 12); do
  if curl -fsS "$HEALTH_URL" | grep -q '"status":"ok"'; then
    echo "[OK] Deployment healthy! Recording $NEW_TAG as last good tag."
    echo "$NEW_TAG" > "$PREV_TAG_FILE"
    exit 0
  fi
  sleep 3
done

echo "[FAIL] Health check failed after rollout!"
if [[ -n "$PREV_TAG" ]]; then
  echo "[ROLLBACK] Restoring previous healthy tag: $PREV_TAG"
  APP_IMAGE_TAG="$PREV_TAG" docker compose up -d --no-deps api-1 api-2
  exit 1
else
  echo "[WARN] No previous tag recorded in $PREV_TAG_FILE; manual intervention required."
  exit 1
fi
