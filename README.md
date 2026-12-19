# Full Stack Open: Containers — exercise repository

Exercise submission repository for the Full Stack Open Part 12 (Containers) course.

## Contents

- `answers/` — written answers for chapter exercises
- `todo-app/` — the course todo application, containerized (chapter 3 and chapter 4, exercises 5-21)
- `todo-tests/` — Playwright end-to-end tests for the production environment
- `my-app/` — containerized development and production environment of my own full stack app (chapter 4, exercises 22-24)

## Own full stack app

The full stack app used in exercises 22-24 lives in its own repository:

https://github.com/Randolfjoan/fs-own-app

Its container configurations are in [`my-app/`](./my-app).

## Running `todo-app` with Docker Compose

### Production stack (Nginx reverse proxy on `http://localhost:8080`)

```bash
cd todo-app
docker compose up -d --build
```

Stop and remove containers/volumes:

```bash
cd todo-app
docker compose down -v
```

### Development stack (HMR + Nodemon)

```bash
cd todo-app
docker compose -f docker-compose.dev.yml up -d --build
```

## Local verification

- Backend tests: `cd todo-app/todo-backend && npm ci && npm test`
- Frontend lint, unit tests, and build: `cd todo-app/todo-frontend && npm ci && npm run lint && npm run test && npm run build`
- E2E tests (against running production stack on port 8080): `cd todo-tests && npm ci && npm run test:e2e`
