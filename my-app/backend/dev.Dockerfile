FROM node:24-slim

WORKDIR /usr/src/app

COPY --chown=node:node package*.json ./

RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --maxsockets=5 --fetch-retries=5

COPY --chown=node:node . .

ENV DEBUG=todo-express-backend:server

USER node

EXPOSE 3000

CMD ["npm", "run", "dev"]
