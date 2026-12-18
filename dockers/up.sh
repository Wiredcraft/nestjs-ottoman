#!/bin/bash

set -ev
cd "$(dirname "$0")"
docker compose up -d --wait --wait-timeout 120
exec ./init-cb.sh
