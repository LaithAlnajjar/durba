#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-infra/compose.prod.yml}"
ENV_FILE="${ENV_FILE:-.env.production}"

usage() {
  echo "Usage: $0 [--yes] <backup-file.dump>" >&2
  exit 1
}

ASSUME_YES=false
DUMP_FILE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --yes|-y)
      ASSUME_YES=true
      shift
      ;;
    -h|--help)
      usage
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage
      ;;
    *)
      if [[ -n "$DUMP_FILE" ]]; then
        usage
      fi
      DUMP_FILE="$1"
      shift
      ;;
  esac
done

[[ -n "$DUMP_FILE" ]] || usage
if [[ ! -f "$DUMP_FILE" || ! -s "$DUMP_FILE" ]]; then
  echo "Backup file does not exist or is empty: $DUMP_FILE" >&2
  exit 1
fi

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

compose_args=(-f "$COMPOSE_FILE")
if [[ -f "$ENV_FILE" ]]; then
  compose_args+=(--env-file "$ENV_FILE")
fi

echo "Verifying archive integrity..."
docker compose "${compose_args[@]}" exec -T postgres pg_restore --list < "$DUMP_FILE" > /dev/null

if [[ "$ASSUME_YES" != true ]]; then
  if [[ ! -t 0 ]]; then
    echo "Refusing to restore non-interactively without --yes." >&2
    exit 1
  fi
  echo "WARNING: This will replace all data in database '${POSTGRES_DB}' with '${DUMP_FILE}'."
  read -r -p "Type RESTORE to continue: " confirm
  if [[ "$confirm" != "RESTORE" ]]; then
    echo "Aborted."
    exit 1
  fi
fi

API_WAS_RUNNING=false
if docker compose "${compose_args[@]}" ps --status running --services 2>/dev/null | grep -qx 'api'; then
  API_WAS_RUNNING=true
  echo "Stopping api service during restore..."
  docker compose "${compose_args[@]}" stop api
fi

restart_api() {
  if [[ "$API_WAS_RUNNING" == true ]]; then
    echo "Starting api service..."
    docker compose "${compose_args[@]}" start api
  fi
}
trap restart_api EXIT

echo "Restoring ${DUMP_FILE} into ${POSTGRES_DB}..."
docker compose "${compose_args[@]}" exec -T postgres \
  pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
  --clean --if-exists --no-owner --no-acl --single-transaction < "$DUMP_FILE"

echo "Verifying restored tables and migrations..."
docker compose "${compose_args[@]}" exec -T postgres \
  psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 -c "
    SELECT 'migrations' AS item, count(*) AS total FROM drizzle.__drizzle_migrations
    UNION ALL SELECT 'users', count(*) FROM platform.users
    UNION ALL SELECT 'attempts', count(*) FROM prep.attempts
    UNION ALL SELECT 'chapter_reading', count(*) FROM prep.chapter_reading
    UNION ALL SELECT 'margin_notes', count(*) FROM prep.margin_notes
    ORDER BY item;
  "

restart_api
trap - EXIT
echo "Restore complete."
