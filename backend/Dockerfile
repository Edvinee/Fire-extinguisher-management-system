FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
COPY shared ./shared/
COPY src ./src/
COPY services ./services/
COPY swagger ./swagger/
COPY scripts ./scripts/

RUN npx prisma generate

ARG SERVICE_ENTRY=services/gateway/server.js
ENV SERVICE_ENTRY=${SERVICE_ENTRY}

EXPOSE 8080

CMD node ${SERVICE_ENTRY}
