# Use official Node LTS image
FROM node:20-alpine AS builder
WORKDIR /app
# Copy package files and install only production deps
COPY server/package*.json ./
RUN npm ci --only=production
# Copy server source
COPY server/ ./
EXPOSE 8080
CMD ["node", "index.js"]
