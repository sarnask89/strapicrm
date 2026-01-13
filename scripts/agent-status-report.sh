#!/bin/bash

# Agent Status Report Generator
# Reads monitor report and creates human-readable status for second agent

REPORT_FILE="/tmp/agent-monitor-report.json"
STATUS_FILE="/tmp/agent-status.txt"

if [ ! -f "$REPORT_FILE" ]; then
    echo "❌ Monitor report not found: $REPORT_FILE"
    echo "   Monitor may not be running. Start it with:"
    echo "   node scripts/monitor-services-node.js"
    exit 1
fi

# Parse JSON report (requires jq or use node)
if command -v jq &> /dev/null; then
    TIMESTAMP=$(jq -r '.timestamp' "$REPORT_FILE")
    BACKEND_STATUS=$(jq -r '.services.backend.http.status' "$REPORT_FILE")
    BACKEND_CODE=$(jq -r '.services.backend.http.http_code' "$REPORT_FILE")
    BACKEND_PROCESS=$(jq -r '.services.backend.process.status' "$REPORT_FILE")
    FRONTEND_STATUS=$(jq -r '.services.frontend.http.status' "$REPORT_FILE")
    FRONTEND_CODE=$(jq -r '.services.frontend.http.http_code' "$REPORT_FILE")
    FRONTEND_PROCESS=$(jq -r '.services.frontend.process.status' "$REPORT_FILE")
    API_CODE=$(jq -r '.api.mikrotik-devices_endpoint.http_code' "$REPORT_FILE")
    ALL_UP=$(jq -r '.summary.all_services_up' "$REPORT_FILE")
else
    # Fallback to node if jq not available
    TIMESTAMP=$(node -e "console.log(require('$REPORT_FILE').timestamp)")
    BACKEND_STATUS=$(node -e "console.log(require('$REPORT_FILE').services.backend.http.status)")
    BACKEND_CODE=$(node -e "console.log(require('$REPORT_FILE').services.backend.http.http_code)")
    BACKEND_PROCESS=$(node -e "console.log(require('$REPORT_FILE').services.backend.process.status)")
    FRONTEND_STATUS=$(node -e "console.log(require('$REPORT_FILE').services.frontend.http.status)")
    FRONTEND_CODE=$(node -e "console.log(require('$REPORT_FILE').services.frontend.http.http_code)")
    FRONTEND_PROCESS=$(node -e "console.log(require('$REPORT_FILE').services.frontend.process.status)")
    API_CODE=$(node -e "console.log(require('$REPORT_FILE').api['mikrotik-devices_endpoint'].http_code)")
    ALL_UP=$(node -e "console.log(require('$REPORT_FILE').summary.all_services_up)")
fi

# Generate status report
cat > "$STATUS_FILE" <<EOF
═══════════════════════════════════════════════════════════════
  AGENT STATUS REPORT - Strapi Services
═══════════════════════════════════════════════════════════════
Generated: $(date)
Report Time: $TIMESTAMP

SERVICES STATUS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Backend (Strapi):
  HTTP Status:    $BACKEND_STATUS (HTTP $BACKEND_CODE)
  Process:        $BACKEND_PROCESS
  URL:            http://localhost:1337

Frontend (Vite):
  HTTP Status:    $FRONTEND_STATUS (HTTP $FRONTEND_CODE)
  Process:        $FRONTEND_PROCESS
  URL:            http://localhost:5173

API Endpoint:
  mikrotik-devices: HTTP $API_CODE

OVERALL STATUS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

All Services: $([ "$ALL_UP" = "true" ] && echo "✅ UP" || echo "❌ DOWN")

═══════════════════════════════════════════════════════════════
Full JSON report: $REPORT_FILE
This status file: $STATUS_FILE
═══════════════════════════════════════════════════════════════
EOF

cat "$STATUS_FILE"





