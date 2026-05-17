#!/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_DIR="/tmp"
TUNNEL_LOG="$LOG_DIR/tunnel.log"
SERVER_LOG="$LOG_DIR/server.log"
TUNNEL_KEY="/tmp/tunnel-key"

echo "=== Starting Grocery Price Bot ==="
echo ""

# Kill old processes
echo "Cleaning up old processes..."
kill $(lsof -ti:3000 2>/dev/null) 2>/dev/null || true
kill $(ps aux | grep "localhost.run" | grep -v grep | awk '{print $2}') 2>/dev/null || true
sleep 1

# Start server
echo "Starting server..."
cd "$PROJECT_DIR"
node src/server.js >> "$SERVER_LOG" 2>&1 &
sleep 2
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health 2>/dev/null | grep -q 200; then
  echo "  Server: OK (port 3000)"
else
  echo "  Server: FAILED"
  exit 1
fi

# Start tunnel
echo "Starting localhost.run tunnel..."
ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=3 \
  -R 80:localhost:3000 -i "$TUNNEL_KEY" -o ExitOnForwardFailure=yes \
  nokey@localhost.run > "$TUNNEL_LOG" 2>&1 &

# Wait for tunnel URL
TUNNEL_URL=""
for i in 1 2 3 4 5 6 7 8; do
  TUNNEL_URL=$(grep -o 'https://[a-z0-9]*\.lhr\.life' "$TUNNEL_LOG" 2>/dev/null | tail -1)
  if [ -n "$TUNNEL_URL" ]; then
    break
  fi
  sleep 2
done

if [ -z "$TUNNEL_URL" ]; then
  echo "  Tunnel: FAILED - check $TUNNEL_LOG"
  exit 1
fi

WEBHOOK_URL="$TUNNEL_URL/whatsapp"

echo "  Tunnel: $TUNNEL_URL"
echo ""
echo "========================================"
echo "  WEBHOOK URL FOR TWILIO:"
echo "  $WEBHOOK_URL"
echo "========================================"
echo ""
echo "1. Open: https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox"
echo "2. Paste this URL in 'WHEN A MESSAGE COMES IN' field:"
echo "   $WEBHOOK_URL"
echo "3. Click Save"
echo ""
echo "Logs:"
echo "  tail -f $SERVER_LOG"
echo ""

# Save URL for reference
echo "$WEBHOOK_URL" > "$LOG_DIR/current_webhook_url.txt"

echo "Bot is running. Press Ctrl+C to stop."
wait
