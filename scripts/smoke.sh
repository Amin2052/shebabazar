#!/usr/bin/env bash
set -euo pipefail
BASE="${BASE:-http://localhost:3000}"

echo "== health =="
curl -s "$BASE/" | head -c 80 || true; echo

echo "== register provider =="
curl -s -c /tmp/c.txt -X POST "$BASE/api/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Auto Provider","email":"auto@sb.bd","password":"pass1234","role":"PROVIDER","phone":"01700000000"}' | head -c 200; echo

echo "== create profile =="
curl -s -b /tmp/c.txt -X POST "$BASE/api/providers" \
  -H 'Content-Type: application/json' \
  -d '{"businessName":"Auto Svc","description":"automated smoke","categoryId":"'"$(curl -s "$BASE/api/categories" | grep -o '\"id\":\"[^\"]*\"' | head -1 | cut -d'"' -f4)"'","area":"Dhanmondi","city":"Dhaka","phone":"01700000000"}' | head -c 200; echo

echo "== admin login =="
curl -s -c /tmp/a.txt -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@marketplace.bd","password":"admin123"}' | head -c 200; echo

echo "== stats =="
curl -s -b /tmp/a.txt "$BASE/api/admin/stats"; echo

echo "SMOKE OK"
