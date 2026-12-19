# Stage 1: run the unit tests. If the tests fail, the build fails.
FROM node:24 AS test-stage

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run test

# Stage 2: build the static files for production.
# VITE_BACKEND_URL must be set BEFORE the build, otherwise it is not baked into the bundle.
FROM test-stage AS build-stage

ENV VITE_BACKEND_URL=http://localhost:8080/api

RUN npm run build

# Stage 3: serve the static files with nginx.
FROM nginx:1.29-alpine

COPY --from=build-stage /usr/src/app/dist /usr/share/nginx/html
