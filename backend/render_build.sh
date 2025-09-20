#!/bin/bash
# Render Build Script

set -e

echo "=== Render Build Started ==="

# Upgrade pip
pip install --upgrade pip

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create necessary directories
mkdir -p /tmp/chroma_store
mkdir -p /tmp/temp_uploads

# Verify installation
echo "=== Verifying Installation ==="
python -c "import fastapi; print(f'FastAPI version: {fastapi.__version__}')"
python -c "import uvicorn; print(f'Uvicorn version: {uvicorn.__version__}')"

# Test import of main app
echo "=== Testing App Import ==="
cd back && python -c "from app.main import app; print('✅ App imported successfully')" && cd ..

echo "=== Build Complete ==="