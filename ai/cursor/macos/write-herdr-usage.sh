#!/bin/bash
# Write Cursor Auto/API plan usage for Herdr mods/cursor-usage.
# Failures are silent so LaunchAgent / callers are not noisy.
set -u

USAGE_DIR="${HOME}/.cursor/herdr-usage"
USAGE_FILE="${USAGE_DIR}/usage.json"
STATE_DB="${HOME}/Library/Application Support/Cursor/User/globalStorage/state.vscdb"
API_URL='https://api2.cursor.sh/aiserver.v1.DashboardService/GetCurrentPeriodUsage'

token_from_keychain() {
  security find-generic-password -s cursor-access-token -w 2>/dev/null
}

token_from_sqlite() {
  [ -f "$STATE_DB" ] || return 1
  sqlite3 "$STATE_DB" "SELECT value FROM ItemTable WHERE key = 'cursorAuth/accessToken' LIMIT 1;" 2>/dev/null
}

token="$(token_from_keychain || true)"
if [ -z "${token}" ]; then
  token="$(token_from_sqlite || true)"
fi
[ -n "${token}" ] || exit 0

body="$(curl -fsS --max-time 8 \
  -X POST "$API_URL" \
  -H "Authorization: Bearer ${token}" \
  -H 'Content-Type: application/json' \
  -H 'Connect-Protocol-Version: 1' \
  -d '{}' 2>/dev/null)" || exit 0

mkdir -p "$USAGE_DIR" 2>/dev/null || exit 0
tmp="$(mktemp "${USAGE_DIR}/usage.json.XXXXXX" 2>/dev/null)" || exit 0

if printf '%s' "$body" | jq -e \
  --argjson now "$(date +%s)" \
  '
  (.planUsage.autoPercentUsed) as $auto
  | (.planUsage.apiPercentUsed) as $api
  | select(($auto != null) or ($api != null))
  | {
      updated_at: $now,
      auto: (if $auto == null then null else { used_percentage: $auto } end),
      api: (if $api == null then null else { used_percentage: $api } end),
      resets_at: (try (.billingCycleEnd | tonumber) catch null)
    }
  | with_entries(select(.value != null))
  ' >"$tmp" 2>/dev/null \
  && [ -s "$tmp" ] \
  && mv -f "$tmp" "$USAGE_FILE" 2>/dev/null; then
  exit 0
fi
rm -f "$tmp" 2>/dev/null
exit 0
