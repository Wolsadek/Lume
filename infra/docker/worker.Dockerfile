FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
RUN npm ci --omit=dev
COPY apps/worker apps/worker
CMD ["npm", "run", "start", "-w", "lume-worker"]
