# Stage 1: install dependencies (cached by package*.json)
FROM node:24-slim AS deps

WORKDIR /usr/src/app

COPY package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --maxsockets=5 --fetch-retries=5

# Stage 2: non-root production runtime
FROM node:24-slim AS runtime

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV DEBUG=todo-express-backend:server

COPY --from=deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --chown=node:node . .

USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]
