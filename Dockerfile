FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source
COPY src ./src
COPY database ./database

# Build TypeScript
RUN npm run build

# Create storage directory
RUN mkdir -p storage

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
