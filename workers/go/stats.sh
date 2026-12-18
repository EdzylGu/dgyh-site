#!/bin/sh
# Landing page → App Store funnel, per day (Taiwan time) and per code.
#   ./stats.sh            last 14 days, from the live database
#   ./stats.sh 30         last 30 days
#   ./stats.sh 14 browser also split by browser (fb / ig / safari / other)
#   LOCAL=1 ./stats.sh    the local `wrangler dev` database instead
# Needs `npx wrangler login` once (Cloudflare account that owns dgyh.tw).
cd "$(dirname "$0")"
DAYS=${1:-14}
case "$DAYS" in ''|*[!0-9]*) echo "days must be a number" >&2; exit 1;; esac
if [ "$2" = "browser" ]; then COLS="code, browser"; else COLS="code"; fi
WHERE="--remote"; [ -n "$LOCAL" ] && WHERE="--local"
npx wrangler d1 execute dgyh-go $WHERE --json --command "
SELECT date(ts / 1000, 'unixepoch', '+8 hours') AS day, $COLS,
       SUM(kind = 'view')  AS views,
       SUM(kind = 'click') AS clicks,
       printf('%.1f%%', 100.0 * SUM(kind = 'click') / MAX(SUM(kind = 'view'), 1)) AS ctr
FROM go_events
WHERE ts >= (strftime('%s', 'now', '+8 hours', 'start of day', '-8 hours', '-$((DAYS - 1)) days') * 1000)
GROUP BY day, $COLS
ORDER BY day DESC, $COLS;" | python3 -c '
import json, sys
rows = json.load(sys.stdin)[0]["results"]
if not rows: sys.exit("no data yet")
cols = list(rows[0])
w = {c: max(len(c), *(len(str(r[c])) for r in rows)) for c in cols}
print("  ".join(c.ljust(w[c]) for c in cols))
for r in rows: print("  ".join(str(r[c]).ljust(w[c]) for c in cols))'
