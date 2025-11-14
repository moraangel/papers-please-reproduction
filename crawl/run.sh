#!/bin/bash

SBATCH_FILE="$1"
PROJECT="$2"
PROXY_HOST="$3"
PROXY_PORT="$4"

DATE="$(date +'%Y-%m-%d-%H%M%S')"
SEED_PATH=${SEED_PATH:-"$PROJECT/seed-$DATE.txt"}
cat /dev/urandom | head -c 16 | xxd -p > "$SEED_PATH"
echo "$DATE" "$SBATCH_FILE" "$SEED_PATH" "$PROXY_HOST" "$PROXY_PORT" >> ~/run.log

sbatch "$SBATCH_FILE" "$SEED_PATH" "$PROXY_HOST" "$PROXY_PORT" | tee --append ~/run.log
