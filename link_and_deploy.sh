#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

echo 'Linking to existing snms project...'
# Press Enter to select snms, then 'y' to confirm
(printf '\n'; sleep 2; echo 'y') | npx @strapi/strapi cloud:link

echo ''
echo 'Deploying to cloud...'
npx @strapi/strapi cloud:deploy --force
