#!/usr/bin/env python3
"""
Deployment validation script - tests all imports and configurations
"""
import sys
import os
import traceback

def test_imports():
    """Test all critical imports"""
    print("🔍 Testing imports...")
    
    try:
        # Test basic FastAPI imports
        from fastapi import FastAPI
        print("✅ FastAPI import successful")
        
        # Test uvicorn
        import uvicorn
        print("✅ Uvicorn import successful")
        
        # Add back directory to path
        current_dir = os.path.dirname(os.path.abspath(__file__))
        back_dir = os.path.join(current_dir, 'back')
        if back_dir not in sys.path:
            sys.path.insert(0, back_dir)
        
        # Test app imports
        from back.app.main import app
        print("✅ Main app import successful")
        
        # Test individual modules
        from back.app.tools import transcribe_audio, summarize_text
        print("✅ Tools import successful")
        
        from back.app.rag_logic import load_and_split_pdf
        print("✅ RAG logic import successful")
        
        from back.app.chat_logic import get_chat_chain
        print("✅ Chat logic import successful")
        
        from back.app.advanced_agent import build_advanced_router
        print("✅ Advanced agent import successful")
        
        return True
        
    except Exception as e:
        print(f"❌ Import failed: {e}")
        traceback.print_exc()
        return False

def test_app_creation():
    """Test FastAPI app creation"""
    print("\n🔍 Testing app creation...")
    
    try:
        # Add back directory to path
        current_dir = os.path.dirname(os.path.abspath(__file__))
        back_dir = os.path.join(current_dir, 'back')
        if back_dir not in sys.path:
            sys.path.insert(0, back_dir)
            
        from back.app.main import app
        
        # Test app properties
        assert hasattr(app, 'routes'), "App should have routes"
        assert len(app.routes) > 0, "App should have at least one route"
        
        print(f"✅ App created successfully with {len(app.routes)} routes")
        return True
        
    except Exception as e:
        print(f"❌ App creation failed: {e}")
        traceback.print_exc()
        return False

def test_environment():
    """Test environment configuration"""
    print("\n🔍 Testing environment...")
    
    # Test port configuration
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    
    print(f"✅ Port: {port}")
    print(f"✅ Host: {host}")
    
    # Test upload directory
    upload_dir = os.getenv("UPLOAD_DIR", "/tmp/temp_uploads")
    print(f"✅ Upload directory: {upload_dir}")
    
    return True

def main():
    """Run all validation tests"""
    print("🚀 Starting deployment validation...\n")
    
    tests = [
        ("Import Tests", test_imports),
        ("App Creation Tests", test_app_creation),
        ("Environment Tests", test_environment),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
            results.append((test_name, False))
    
    print("\n" + "="*50)
    print("📊 VALIDATION RESULTS")
    print("="*50)
    
    all_passed = True
    for test_name, passed in results:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} - {test_name}")
        if not passed:
            all_passed = False
    
    print("="*50)
    if all_passed:
        print("🎉 ALL TESTS PASSED - Ready for Render deployment!")
        return 0
    else:
        print("⚠️  SOME TESTS FAILED - Fix issues before deploying")
        return 1

if __name__ == "__main__":
    sys.exit(main())