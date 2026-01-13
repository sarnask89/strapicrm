#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

echo '=== Linking to existing snms project ==='
# Link to existing project - press Enter to select snms, then y to confirm
printf '\n\ny\n' | timeout 60 npx @strapi/strapi cloud:link

echo ''
echo '=== Deploying to Strapi Cloud ==='
npx @strapi/strapi cloud:deploy --force
