FROM node:18-alpine

WORKDIR /worker

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

CMD ["npm", "start"]
