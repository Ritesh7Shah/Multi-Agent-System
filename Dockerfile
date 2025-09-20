# Combined Dockerfile for Backend (FastAPI) + Frontend (React)
# 1. Build frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# 2. Build backend
FROM python:3.11-slim AS backend
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --upgrade pip && pip install --no-cache-dir -r requirements.txt
COPY backend/ .

# 3. Copy frontend build to backend static directory
COPY --from=frontend-builder /app/frontend/dist ./back/app/static

# 4. Expose port and run backend (serving static files)
EXPOSE 8000
CMD ["uvicorn", "back.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
