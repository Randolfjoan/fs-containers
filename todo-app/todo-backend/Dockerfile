# Stage 1: install production dependencies (cached by package*.json)
FROM node:24-slim AS deps

WORKDIR /usr/src/app

COPY package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --omit=dev --maxsockets=5 --fetch-retries=5

# Stage 2: run backend unit tests (build fails if tests fail)
FROM node:24-slim AS test

WORKDIR /usr/src/app

COPY package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --maxsockets=5 --fetch-retries=5

COPY . .

RUN npm test

# Stage 3: minimal non-root production runtime
FROM node:24-slim AS runtime

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV DEBUG=todo-express-backend:server

COPY --from=deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node bin ./bin
COPY --chown=node:node mongo ./mongo
COPY --chown=node:node redis ./redis
COPY --chown=node:node routes ./routes
COPY --chown=node:node util ./util
COPY --chown=node:node app.js ./

USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "./bin/www"]
