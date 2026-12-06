#!/bin/sh
set -eu

attempt=0
until php -r 'require "src/bootstrap.php"; database();' >/dev/null 2>&1; do
    attempt=$((attempt + 1))
    if [ "$attempt" -ge 30 ]; then
        echo "Database connection unavailable after $attempt attempts." >&2
        exit 1
    fi
    sleep 2
done

php bin/migrate.php
exec docker-php-entrypoint "$@"
