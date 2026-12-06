FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --prefer-offline
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]