FROM node:22-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/major-recommendation-frontend/package*.json ./
RUN npm ci
COPY frontend/major-recommendation-frontend/ ./
RUN npm run build

FROM node:22-bookworm-slim
ENV NODE_ENV=production PYTHON_EXECUTABLE=python3 PYTHONIOENCODING=utf-8
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY algorithm /app/algorithm
COPY database/prod-ca-2021.crt /app/database/prod-ca-2021.crt
COPY --from=frontend-build /app/frontend/dist /app/frontend/major-recommendation-frontend/dist
EXPOSE 10000
CMD ["npm", "start"]
