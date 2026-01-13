#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

# Login to Strapi Cloud
echo 'Logging in to Strapi Cloud...'
(
  echo 'Y'
  sleep 2
  echo 'p.sarnecki89@gmail.com'
  sleep 2
  echo 'WpHBEYs3VpcuM8x'
) | npx @strapi/strapi cloud:login

# List projects to verify login
echo ''
echo 'Listing cloud projects...'
npx @strapi/strapi cloud:projects

# Deploy to cloud
echo ''
echo 'Deploying to Strapi Cloud...'
npx @strapi/strapi cloud:deploy --force
