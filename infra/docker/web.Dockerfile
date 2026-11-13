FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
RUN npm ci
COPY apps/web apps/web
RUN npm run build -w lume-web
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start", "-w", "lume-web"]
