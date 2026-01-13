# Dockerfile for Strapi CRM on Amazon Linux 2023
# Base image: Amazon Linux 2023
FROM amazonlinux:2023

# Metadata
LABEL maintainer="Strapi CRM Team"
LABEL description="Strapi 5.x CRM Application on Amazon Linux 2023"
LABEL version="1.0"

# Set environment variables
ENV NODE_VERSION=20.19.6
ENV NPM_VERSION=10.8.2
ENV NODE_ENV=production
ENV STRAPI_DISABLE_UPDATE_NOTIFICATION=true
ENV STRAPI_TELEMETRY_DISABLED=true

# Install system dependencies
RUN dnf update -y && \
    dnf install -y \
    gcc-c++ \
    make \
    python3 \
    git \
    curl \
    tar \
    gzip \
    && dnf clean all

# Install Node.js 20 using NodeSource repository
RUN curl -fsSL https://rpm.nodesource.com/setup_20.x | bash - && \
    dnf install -y nodejs && \
    node --version && \
    npm --version

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application files
COPY . .

# Build Strapi admin panel
RUN npm run build

# Create necessary directories
RUN mkdir -p .tmp public/uploads

# Set permissions
RUN chmod -R 755 /app && \
    chown -R 1000:1000 /app

# Expose port
EXPOSE 1337

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:1337/_health || exit 1

# Switch to non-root user
USER 1000

# Start Strapi
CMD ["npm", "run", "start:production"]





