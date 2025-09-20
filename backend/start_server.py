#!/usr/bin/env python3
"""
Production startup script for Render deployment
"""
import os
import sys
import logging
import uvicorn

def main():
    """Start the FastAPI server with production settings"""
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    logger = logging.getLogger(__name__)
    
    # Add the back directory to Python path
    current_dir = os.path.dirname(os.path.abspath(__file__))
    back_dir = os.path.join(current_dir, 'back')
    
    if back_dir not in sys.path:
        sys.path.insert(0, back_dir)
    
    logger.info(f"Current directory: {current_dir}")
    logger.info(f"Back directory: {back_dir}")
    logger.info(f"Python path: {sys.path[:3]}")  # Show first 3 entries
    
    # Get configuration from environment
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    workers = int(os.getenv("WORKERS", 1))
    
    logger.info(f"Starting AI Chatbot API server...")
    logger.info(f"Host: {host}")
    logger.info(f"Port: {port}")
    logger.info(f"Workers: {workers}")
    logger.info(f"Environment: {os.getenv('ENVIRONMENT', 'development')}")
    
    # Verify we can import the app
    try:
        from back.app.main import app
        logger.info("✅ Successfully imported FastAPI app")
    except ImportError as e:
        logger.error(f"❌ Failed to import app: {e}")
        sys.exit(1)
    
    # Start the server
    uvicorn.run(
        "back.app.main:app",
        host=host,
        port=port,
        workers=workers if workers > 1 else None,
        log_level="info",
        access_log=True,
        reload=False,
        loop="asyncio"
    )

if __name__ == "__main__":
    main()