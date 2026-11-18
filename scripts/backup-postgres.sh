#!/usr/bin/env sh
set -eu

backup_dir=${1:-backups}
mkdir -p "$backup_dir"
file="$backup_dir/lume-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"
docker compose exec -T postgres pg_dump -U lume lume | gzip -9 > "$file"
printf '%s\n' "$file"
