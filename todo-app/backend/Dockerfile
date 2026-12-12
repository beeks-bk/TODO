# Base image with Node
FROM node:20-alpine
# Working folder inside the container
WORKDIR /app
# Copy dependency list first (caching)
COPY package*.json ./
RUN npm install
# Copy the rest of the code
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
