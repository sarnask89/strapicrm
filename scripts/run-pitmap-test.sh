#!/bin/bash
# Run PITMAP scripts on VM (execute this on VM)

PASSWORD="1234qwer"
HOST="10.0.222.219"
USER="sarnask8"

echo "🚀 Running PITMAP filter script on VM..."

sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no $USER@$HOST << 'EOF'
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

echo "📂 Step 1: Filtering CSV..."
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv

echo ""
echo "📊 Step 2: Checking filtered file..."
if [ -f data/pitmap-sandomierz.csv ]; then
    echo "✅ Filtered file created"
    wc -l data/pitmap-sandomierz.csv
    head -3 data/pitmap-sandomierz.csv
else
    echo "❌ Filtered file not found"
fi

echo ""
echo "🔄 Step 3: Testing GPS update script (dry run - will check API connection)..."
curl -s http://localhost:1337/_health > /dev/null && echo "✅ Strapi is running" || echo "⚠️  Strapi may not be running"

EOF

echo "✅ Test complete!"







