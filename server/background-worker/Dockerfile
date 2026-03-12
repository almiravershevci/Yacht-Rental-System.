FROM node:20

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (sharp will build correctly now)
RUN npm install

# Copy source code
COPY src/ ./src/

# Note: shared/ directory is mounted as volume at runtime via docker-compose

# Expose port (optional, workers don't need HTTP)
EXPOSE 3006

# Start worker
CMD ["npm", "start"]
