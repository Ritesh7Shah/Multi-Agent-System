#!/usr/bin/env python3
"""
Test script for the updated DuckDuckGo search functionality
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'back'))

from back.app.tools import web_search

def test_web_search():
    """Test the updated web search function"""
    print("Testing updated DuckDuckGo search...")
    
    try:
        # Test search
        query = "Python programming language"
        result = web_search(query)
        
        print(f"Query: {query}")
        print(f"Result: {result[:500]}...")  # Show first 500 chars
        print("✅ Web search test passed!")
        
    except Exception as e:
        print(f"❌ Web search test failed: {e}")

if __name__ == "__main__":
    test_web_search()