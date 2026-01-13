#!/bin/bash
source ~/.nvm/nvm.sh
cd ~/strapi-crm

# Use expect-like behavior with printf and sleep
{
  # Accept default project name
  printf '\n'
  sleep 2
  # Select Node.js 20 (already selected, just confirm)
  printf '\n'
  sleep 2
  # Continue with any additional prompts
  printf '\n'
  sleep 2
} | npx @strapi/strapi cloud:deploy --force 2>&1

