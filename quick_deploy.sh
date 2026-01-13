#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

echo '=== Strapi Cloud Deployment ==='
echo ''
echo 'Step 1: Logging in...'
(echo 'Y'; sleep 1; echo 'p.sarnecki89@gmail.com'; sleep 1; echo 'WpHBEYs3VpcuM8x') | timeout 30 npx @strapi/strapi cloud:login 2>&1 | tail -10

echo ''
echo 'Step 2: Deploying...'
npx @strapi/strapi cloud:deploy --force 2>&1
