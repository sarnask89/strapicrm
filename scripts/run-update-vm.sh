#!/bin/bash
# Run GPS update script on VM via SSH

ssh sarnask8@10.0.222.219 << 'ENDSSH'
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

echo "🔍 Checking Strapi status..."
curl -s http://localhost:1337/_health && echo "" || echo "⚠️  Strapi not responding"

echo ""
echo "🚀 Running GPS update script..."
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv

echo ""
echo "📊 Checking debug logs..."
if [ -f .cursor/debug.log ]; then
    echo "✅ Debug log file exists"
    echo "Log entries: $(wc -l < .cursor/debug.log)"
    echo ""
    echo "Hypothesis coverage:"
    cat .cursor/debug.log | jq -r '.hypothesisId' 2>/dev/null | sort | uniq -c || echo "jq not available or log format issue"
else
    echo "⚠️  Debug log file not found"
fi
ENDSSH







