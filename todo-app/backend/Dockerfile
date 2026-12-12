# Build the app with a recent Node version.
FROM node:20-bookworm-slim AS app
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

# Run Node and MongoDB together in one container as requested.
FROM mongo:7.0
COPY --from=app /usr/local/ /usr/local/
WORKDIR /app
COPY --from=app /app /app
COPY docker-entrypoint.sh /usr/local/bin/start-team-task-app
RUN chmod +x /usr/local/bin/start-team-task-app
VOLUME ["/data/db"]
EXPOSE 5000
ENTRYPOINT ["/usr/local/bin/start-team-task-app"]
