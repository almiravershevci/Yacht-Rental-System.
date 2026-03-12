FROM node:18-slim

# Install OpenSSL (REQUIRED by Prisma)
RUN apt-get update -y \
  && apt-get install -y openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Generate Prisma client for linux + openssl
RUN npx prisma generate

EXPOSE 3003

CMD ["npm", "start"]
