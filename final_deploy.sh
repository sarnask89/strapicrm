#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

# Deploy with automated responses
yes '' | head -3 | npx @strapi/strapi cloud:deploy --force 2>&1 | tee deploy_final.log
