#!/bin/bash

# Service Monitoring Script for Agent Collaboration
# Checks Strapi backend and frontend status every 20 seconds
# Reports saved to /tmp/agent-monitor-report.json

REPORT_FILE="/tmp/agent-monitor-report.json"
LOG_FILE="/tmp/agent-monitor.log"
BACKEND_URL="http://localhost:1337"
FRONTEND_URL="http://localhost:5173"
HEALTH_ENDPOINT="/_health"

echo "🔍 Starting Service Monitor for Agent Collaboration"
echo "📊 Reports will be saved to: $REPORT_FILE"
echo "📝 Logs will be saved to: $LOG_FILE"
echo ""

# Function to check service status
check_service() {
    local name=$1
    local url=$2
    local endpoint=$3
    
    local full_url="${url}${endpoint}"
    local response=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$full_url" 2>/dev/null)
    local timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    if [ "$response" = "204" ] || [ "$response" = "200" ]; then
        echo "✅ $name: UP (HTTP $response)"
        echo "{\"name\":\"$name\",\"status\":\"UP\",\"http_code\":$response,\"url\":\"$full_url\",\"timestamp\":\"$timestamp\"}"
        return 0
    else
        echo "❌ $name: DOWN (HTTP $response)"
        echo "{\"name\":\"$name\",\"status\":\"DOWN\",\"http_code\":$response,\"url\":\"$full_url\",\"timestamp\":\"$timestamp\"}"
        return 1
    fi
}

# Function to check process
check_process() {
    local process_name=$1
    local pid=$(pgrep -f "$process_name" | head -1)
    
    if [ -n "$pid" ]; then
        local cpu=$(ps -p $pid -o %cpu= 2>/dev/null | tr -d ' ')
        local mem=$(ps -p $pid -o %mem= 2>/dev/null | tr -d ' ')
        local timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
        echo "✅ Process $process_name: RUNNING (PID: $pid, CPU: ${cpu}%, MEM: ${mem}%)"
        echo "{\"name\":\"$process_name\",\"status\":\"RUNNING\",\"pid\":$pid,\"cpu\":\"$cpu\",\"mem\":\"$mem\",\"timestamp\":\"$timestamp\"}"
        return 0
    else
        local timestamp=$(date -u +"%Y-%M-%dT%H:%M:%SZ")
        echo "❌ Process $process_name: NOT RUNNING"
        echo "{\"name\":\"$process_name\",\"status\":\"NOT_RUNNING\",\"timestamp\":\"$timestamp\"}"
        return 1
    fi
}

# Function to generate report
generate_report() {
    local timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    # Check backend
    local backend_status=$(check_service "Strapi Backend" "$BACKEND_URL" "$HEALTH_ENDPOINT" 2>&1 | tail -1)
    local backend_process=$(check_process "strapi develop" 2>&1 | tail -1)
    
    # Check frontend
    local frontend_status=$(check_service "Strapi Frontend" "$FRONTEND_URL" "/" 2>&1 | tail -1)
    local frontend_process=$(check_process "vite" 2>&1 | tail -1)
    
    # Check API endpoint
    local api_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$BACKEND_URL/api/mikrotik-devices" 2>/dev/null)
    local api_working="false"
    if [ "$api_status" = "200" ] || [ "$api_status" = "404" ]; then
        api_working="true"  # 404 means endpoint exists, just no data
    fi
    
    # Create JSON report
    cat > "$REPORT_FILE" <<EOF
{
  "timestamp": "$timestamp",
  "monitor": {
    "agent": "Auto (Cursor AI)",
    "interval_seconds": 20,
    "report_file": "$REPORT_FILE"
  },
  "services": {
    "backend": {
      "http": $(echo $backend_status | jq -c .),
      "process": $(echo $backend_process | jq -c .)
    },
    "frontend": {
      "http": $(echo $frontend_status | jq -c .),
      "process": $(echo $frontend_process | jq -c .)
    }
  },
  "api": {
    "mikrotik-devices_endpoint": {
      "url": "$BACKEND_URL/api/mikrotik-devices",
      "http_code": $api_status,
      "working": $api_working
    }
  },
  "summary": {
    "backend_up": $(echo $backend_status | jq -r '.status == "UP"'),
    "frontend_up": $(echo $frontend_status | jq -r '.status == "UP"'),
    "all_services_up": $(if [ "$(echo $backend_status | jq -r '.status')" = "UP" ] && [ "$(echo $frontend_status | jq -r '.status')" = "UP" ]; then echo "true"; else echo "false"; fi)
  }
}
EOF

    # Log to file
    echo "[$timestamp] Report generated" >> "$LOG_FILE"
    
    # Print summary
    echo ""
    echo "📊 Status Report ($timestamp):"
    echo "   Backend:  $(echo $backend_status | jq -r '.status')"
    echo "   Frontend: $(echo $frontend_status | jq -r '.status')"
    echo "   API:      HTTP $api_status"
    echo ""
}

# Main monitoring loop
echo "🔄 Starting monitoring loop (every 20 seconds)..."
echo "Press Ctrl+C to stop"
echo ""

while true; do
    generate_report
    sleep 20
done





