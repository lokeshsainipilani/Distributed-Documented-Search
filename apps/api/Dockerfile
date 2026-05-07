FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY turbo.json ./
COPY tsconfig.json ./
COPY apps ./apps
COPY packages ./packages

RUN npm install
RUN npm run build
EXPOSE 3000

CMD ["npm", "run", "start"]