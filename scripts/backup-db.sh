#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-infra/compose.prod.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"
BACKUP_DIR="${BACKUP_DIR:-backups}"

read_env_var() {
  local key="$1"
  local file="$2"
  [[ -f "$file" ]] || return 1
  local line
  line="$(grep -E "^${key}=" "$file" | tail -n 1 || true)"
  [[ -n "$line" ]] || return 1
  printf '%s' "${line#*=}" | tr -d '\r'
}

POSTGRES_USER="${POSTGRES_USER:-$(read_env_var POSTGRES_USER "$ENV_FILE" || echo lt)}"
POSTGRES_DB="${POSTGRES_DB:-$(read_env_var POSTGRES_DB "$ENV_FILE" || echo life_tracker)}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-$(read_env_var BACKUP_RETENTION_DAYS "$ENV_FILE" || echo 30)}"

compose_args=(-f "$COMPOSE_FILE")
if [[ -f "$ENV_FILE" ]]; then
  compose_args+=(--env-file "$ENV_FILE")
fi

mkdir -p "$BACKUP_DIR"
timestamp="$(date -u +%Y-%m-%d_%H%M%S)"
target="${BACKUP_DIR}/durba-${timestamp}.dump"
tmp="${BACKUP_DIR}/.durba-${timestamp}.dump.tmp"

cleanup() {
  rm -f "$tmp"
}
trap cleanup EXIT

docker compose "${compose_args[@]}" exec -T postgres \
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner --no-acl > "$tmp"

docker compose "${compose_args[@]}" exec -T postgres \
  pg_restore --list < "$tmp" > /dev/null

chmod 600 "$tmp"
mv "$tmp" "$target"
trap - EXIT

find "$BACKUP_DIR" -maxdepth 1 -type f -name 'durba-*.dump' -mtime +"$BACKUP_RETENTION_DAYS" -delete

size="$(du -h "$target" | cut -f1)"
echo "Backup verified and saved: ${target} (${size})"
