#!/bin/bash

# Render Build Script for Python FastAPI Backend

echo "=== Starting Render Build ==="

# Install Python dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Verify the application structure
echo "=== Verifying Application Structure ==="
ls -la
echo "=== Back directory ==="
ls -la back/
echo "=== App directory ==="
ls -la back/app/
echo "=== Main.py exists? ==="
ls -la back/app/main.py

# Create necessary directories
mkdir -p /tmp/chroma_store
mkdir -p /tmp/temp_uploads

echo "=== Build Complete ==="