# LLM-Powered CI/CD Service Container
FROM node:18-alpine AS base

# Install security updates and required packages
RUN apk update && apk upgrade && apk add --no-cache \
    dumb-init \
    git \
    curl \
    jq \
    && rm -rf /var/cache/apk/*

# Create app directory
WORKDIR /usr/src/app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S llm-service -u 1001 -G nodejs

# Dependencies stage
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM base AS production

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy LLM service files
COPY scripts/ ./scripts/
COPY server/ ./server/
COPY healthcheck.js ./

# Make scripts executable
RUN chmod +x scripts/*.js

# Change ownership to non-root user
RUN chown -R llm-service:nodejs /usr/src/app
USER llm-service

# Expose API port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the LLM service
CMD ["node", "server/index.js"]