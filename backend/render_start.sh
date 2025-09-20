#!/bin/bash
# Render Start Script

set -e

echo "=== Starting AI Chatbot API ==="

# Navigate to the backend directory
cd backend

# Set Python path to include the back directory
export PYTHONPATH="/opt/render/project/src/backend/back:$PYTHONPATH"

# Log environment info
echo "Current Directory: $(pwd)"
echo "Python Path: $PYTHONPATH"
echo "Port: ${PORT:-8000}"
echo "Host: ${HOST:-0.0.0.0}"
echo "Environment: ${ENVIRONMENT:-production}"

# Verify the structure
echo "=== Directory Structure ==="
ls -la
echo "=== Back Directory ==="
ls -la back/
echo "=== App Directory ==="
ls -la back/app/

# Start the application
exec uvicorn back.app.main:app \
    --host "${HOST:-0.0.0.0}" \
    --port "${PORT:-8000}" \
    --workers "${WORKERS:-1}" \
    --log-level info \
    --access-log \
    --no-reload