#!/bin/bash
# Run filter script on VM via SSH

ssh sarnask8@10.0.222.219 << 'ENDSSH'
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
echo "🚀 Running filter script..."
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
echo ""
echo "📊 Checking results..."
if [ -f data/pitmap-sandomierz.csv ]; then
    echo "✅ Filtered file created"
    wc -l data/pitmap-sandomierz.csv
    echo "First 3 lines:"
    head -3 data/pitmap-sandomierz.csv
else
    echo "❌ Filtered file not found"
fi
ENDSSH







