"""
Simple app entry point for Render deployment
"""
import sys
import os

# Add the back directory to Python path
current_dir = os.path.dirname(os.path.abspath(__file__))
back_dir = os.path.join(current_dir, 'back')
sys.path.insert(0, back_dir)

# Import the FastAPI app
from back.app.main import app

# This allows uvicorn to find the app as "app:app"
__all__ = ['app']