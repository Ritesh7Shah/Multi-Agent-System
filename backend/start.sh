#!/bin/bash

# Render Start Script for Python FastAPI Backend

echo "=== Starting FastAPI Application ==="

# Set Python path
export PYTHONPATH=/opt/render/project/src/back:$PYTHONPATH

# Start the application
uvicorn back.app.main:app --host 0.0.0.0 --port ${PORT:-8000}