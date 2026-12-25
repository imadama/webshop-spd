#!/bin/sh
# Run on the Docker host with a trusted Coolify custom-format PostgreSQL dump.
set -eu
if [ "$#" -ne 1 ] || [ ! -f "$1" ] || [ ! -s "$1" ]; then
  echo "Usage: sh scripts/check-postgres-backup.sh /path/to/backup.dmp" >&2
  exit 2
fi

# No production credentials, host mounts or network. Stream the dump via stdin.
docker run --rm -i --pull=never --network none --memory 512m --cpus 0.75 \
  --user postgres --tmpfs /tmp:rw,size=300m,mode=1777 \
  --entrypoint sh postgres:16-alpine -ec '
    export PGHOST=/tmp
    initdb -D /tmp/check -A trust >/dev/null
    pg_ctl -D /tmp/check -l /tmp/check.log -o "-k /tmp" -w start
    pg_restore --no-owner --no-acl --exit-on-error --single-transaction \
      -d postgres 2>/tmp/errors || {
        echo "Restore failed. Check dump format, PostgreSQL version and available space." >&2
        exit 1
      }
    psql -X -v ON_ERROR_STOP=1 -c "
      SELECT count(*) AS tables FROM pg_catalog.pg_tables WHERE schemaname=current_schema();
      SELECT count(*) AS products FROM product;
      SELECT count(*) AS regions FROM region;"
    invalid=$(psql -XAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM pg_index WHERE NOT indisvalid")
    [ "$invalid" = 0 ] || { echo "Invalid indexes: $invalid" >&2; exit 1; }
    pg_ctl -D /tmp/check -m fast -w stop
    echo RESTORE_OK
  ' < "$1"
