# Stage 1: Build the Vite app
FROM docker.io/node:20-slim AS builder

WORKDIR /build

# Copy package files first for better layer caching
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the production bundle
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginxinc/nginx-unprivileged:alpine3.22-slim

# Copy built assets from builder stage
COPY --from=builder /build/dist /usr/share/nginx/html

# Copy nginx configuration
COPY config/nginx.conf /etc/nginx/conf.d/default.conf

# Copy and setup entrypoint for runtime config injection
COPY config/docker-entrypoint.sh /docker-entrypoint.sh

# Set permissions
USER root
RUN chmod +x /docker-entrypoint.sh && \
    adduser -u 10000 default -G root --disabled-password 2>/dev/null || true && \
    chown -R 10000:0 /usr/share/nginx && \
    chown -R 10000:0 /etc/nginx

USER 10000

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/health || exit 1

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
