#!/bin/sh
set -eu

mkdir -p /data/db
chown mongodb:mongodb /data/db

# Keep MongoDB private to this container; Express connects through localhost.
gosu mongodb mongod --dbpath /data/db --bind_ip 127.0.0.1 --fork --logpath /tmp/mongod.log

until mongosh --quiet --eval 'db.adminCommand("ping").ok' >/dev/null 2>&1; do
  sleep 1
done

cd /app
node server.js &
server_pid=$!

cleanup() {
  kill -TERM "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  gosu mongodb mongod --dbpath /data/db --shutdown >/dev/null 2>&1 || true
}

trap cleanup EXIT
trap 'exit 0' INT TERM
wait "$server_pid"
