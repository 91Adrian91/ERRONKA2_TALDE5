FROM node:24-bookworm-slim

WORKDIR /app
RUN install -d -o node -g node /app/.local
COPY server.mjs ./BackendServer/server.mjs

USER node
EXPOSE 3000
CMD ["node", "BackendServer/server.mjs"]
