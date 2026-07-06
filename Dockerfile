# ==========================================
# Stage 1: Build the React Frontend SPA
# ==========================================
FROM node:20-alpine AS frontend-builder
WORKDIR /frontend

# Copy dependency configs and lockfiles
COPY frontend/package*.json ./
RUN npm ci

# Copy frontend source code and compile
COPY frontend/ ./
RUN npm run build

# ==========================================
# Stage 2: Build the FastAPI Backend Runtime
# ==========================================
FROM python:3.12-slim
WORKDIR /app

# Set non-interactive timezone and env configurations
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# Install backend dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source code and config templates
COPY src/ ./src/
COPY config/ ./config/

# Copy compiled frontend assets from Stage 1
COPY --from=frontend-builder /frontend/dist ./frontend/dist

# Expose port (FastAPI default is 8000)
EXPOSE 8000

# Start server. Evaluates $PORT dynamically (vital for GCP Cloud Run and Render deploys)
CMD ["sh", "-c", "python -m uvicorn src.app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
