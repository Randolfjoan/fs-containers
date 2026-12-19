# Stage 1: install dependencies (cached by package*.json)
FROM node:24-slim AS deps

WORKDIR /usr/src/app

COPY package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --include=optional --maxsockets=5 --fetch-retries=5 \
  && node -e "import('rolldown')"

# Stage 2: lint and run the unit tests (build fails if checks fail)
FROM deps AS test-stage

COPY . .

RUN npm run lint && npm run test

# Stage 3: build the static files for production.
# VITE_BACKEND_URL must be set BEFORE the build, otherwise it is not baked into the bundle.
FROM test-stage AS build-stage

ARG VITE_BACKEND_URL=http://localhost:8080/api
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}

RUN npm run build

# Stage 4: serve the static files with nginx.
FROM nginx:1.29-alpine AS runtime

COPY --from=build-stage /usr/src/app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/ >/dev/null || exit 1
