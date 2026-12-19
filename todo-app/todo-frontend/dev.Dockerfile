FROM node:24-slim

WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --include=optional --maxsockets=5 --fetch-retries=5 \
  && node -e "import('rolldown')"

COPY --chown=node:node . .

ENV VITE_BACKEND_URL=http://localhost:8080/api

USER node

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
