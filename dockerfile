# frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ .
RUN npm run build

# backend
FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --production

COPY backend/ .

COPY --from=frontend-builder /frontend/dist ./public

EXPOSE 5000

CMD ["npm", "run", "start:prod"]