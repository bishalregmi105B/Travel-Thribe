#!/usr/bin/env python3

"""
Test script to verify Nepal Tourism API setup
"""

import sys
import os
import importlib.util

def test_imports():
    """Test that all modules can be imported without errors"""
    print("🔍 Testing module imports...")
    
    try:
        # Test database module
        from database import db, migrate, ma
        print("✅ database module imported successfully")
        
        # Test models
        from models.base import BaseModel
        from models.country import Country, State, City
        from models.place import Place
        from models.category import PlaceCategory
        from models.review import PlaceReview
        from models.image import PlaceImage
        from models.tag import PlaceTag
        from models.weather import PlaceWeather
        from models.event import PlaceEvent
        from models.tip import PlaceTip
        print("✅ All model imports successful")
        
        # Test config
        from config import config
        print("✅ Config imported successfully")
        
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def test_flask_app():
    """Test that Flask app can be created"""
    print("🌐 Testing Flask app creation...")
    
    try:
        from app import create_app
        app = create_app('testing')  # Use testing config to avoid DB connection
        print("✅ Flask app created successfully")
        return True
    except Exception as e:
        print(f"❌ Failed to create Flask app: {e}")
        return False

def check_dependencies():
    """Check if all required dependencies are installed"""
    print("📦 Checking dependencies...")
    
    required_packages = [
        'flask',
        'flask_sqlalchemy', 
        'flask_cors',
        'flask_migrate',
        'pymysql',
        'marshmallow',
        'flask_marshmallow',
        'marshmallow_sqlalchemy'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        if importlib.util.find_spec(package) is None:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Missing packages: {', '.join(missing_packages)}")
        print("💡 Run: pip install -r requirements.txt")
        return False
    else:
        print("✅ All dependencies are installed")
        return True

def main():
    print("🏔️  Nepal Tourism API Setup Test")
    print("=" * 50)
    
    all_tests_passed = True
    
    # Check dependencies
    if not check_dependencies():
        all_tests_passed = False
    
    print()
    
    # Test imports
    if not test_imports():
        all_tests_passed = False
    
    print()
    
    # Test Flask app
    if not test_flask_app():
        all_tests_passed = False
    
    print()
    
    if all_tests_passed:
        print("🎉 All tests passed! Your API setup is ready.")
        print("💡 You can now run: python app.py")
    else:
        print("❌ Some tests failed. Please fix the issues above.")
        print("💡 Run: python setup.py to install dependencies")
    
    return 0 if all_tests_passed else 1

if __name__ == "__main__":
    sys.exit(main())
