FROM node:18

WORKDIR /app

# Copy package files first for npm install
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy prisma folder into the container
COPY prisma ./prisma

# Generate Prisma client
RUN npx prisma generate

# Now copy the rest of the files
COPY . .

# Expose the port
EXPOSE 3004

CMD ["npm", "run", "dev"]
