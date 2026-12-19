FROM node:24

WORKDIR /usr/src/app

COPY --chown=node:node . .

RUN npm ci

ENV DEBUG=todo-express-backend:server

USER node

CMD ["npm", "start"]
