FROM node:22-slim

WORKDIR /app

# Install dependencies (works with or without package-lock.json)
COPY package.json ./
RUN npm install

# Copy source code and build production frontend bundle
COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "start"]
