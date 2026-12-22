FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY tsconfig.json ./
COPY src ./src
COPY documents ./documents
COPY config ./config
COPY public-docs ./public-docs
EXPOSE 4001
CMD ["npm", "start"]
