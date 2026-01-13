#!/bin/bash

# AWS ECS Deployment Script for Strapi CRM
# This script builds and deploys the Docker image to Amazon ECS

set -e

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
AWS_ACCOUNT_ID="${AWS_ACCOUNT_ID:-YOUR_ACCOUNT_ID}"
ECR_REPO_NAME="${ECR_REPO_NAME:-strapi-crm}"
ECR_REPO_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO_NAME}"
CLUSTER_NAME="${CLUSTER_NAME:-strapi-crm-cluster}"
SERVICE_NAME="${SERVICE_NAME:-strapi-crm-service}"
TASK_DEFINITION="${TASK_DEFINITION:-strapi-crm}"

echo "🚀 Starting AWS ECS Deployment"
echo "================================"
echo "Region: $AWS_REGION"
echo "Account: $AWS_ACCOUNT_ID"
echo "Repository: $ECR_REPO_URI"
echo ""

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed"
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    exit 1
fi

# Login to ECR
echo "🔐 Logging in to Amazon ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPO_URI

# Create ECR repository if it doesn't exist
echo "📦 Checking ECR repository..."
if ! aws ecr describe-repositories --repository-names $ECR_REPO_NAME --region $AWS_REGION &> /dev/null; then
    echo "   Creating ECR repository..."
    aws ecr create-repository --repository-name $ECR_REPO_NAME --region $AWS_REGION
fi

# Build Docker image
echo "🔨 Building Docker image..."
docker build -t $ECR_REPO_NAME:latest -f Dockerfile .

# Tag image
echo "🏷️  Tagging image..."
docker tag $ECR_REPO_NAME:latest $ECR_REPO_URI:latest
docker tag $ECR_REPO_NAME:latest $ECR_REPO_URI:$(date +%Y%m%d-%H%M%S)

# Push image to ECR
echo "📤 Pushing image to ECR..."
docker push $ECR_REPO_URI:latest
docker push $ECR_REPO_URI:$(date +%Y%m%d-%H%M%S)

# Update ECS service
echo "🔄 Updating ECS service..."
aws ecs update-service \
    --cluster $CLUSTER_NAME \
    --service $SERVICE_NAME \
    --force-new-deployment \
    --region $AWS_REGION

echo ""
echo "✅ Deployment completed!"
echo "   Image: $ECR_REPO_URI:latest"
echo "   Service: $SERVICE_NAME"
echo "   Cluster: $CLUSTER_NAME"
echo ""
echo "📊 Check service status:"
echo "   aws ecs describe-services --cluster $CLUSTER_NAME --services $SERVICE_NAME --region $AWS_REGION"





