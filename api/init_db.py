#!/usr/bin/env python3

"""
Database initialization script for Nepal Tourism API
Creates all tables and populates with sample data
"""

from app import create_app
from database import db
from models import *  # Import all models
import sys
import os

def init_database():
    """Initialize database tables and sample data."""
    app = create_app()
    
    with app.app_context():
        try:
            print("🗄️  Creating database tables...")
            
            # Drop all tables (be careful in production!)
            print("⚠️  Dropping existing tables...")
            db.drop_all()
            
            # Create all tables
            print("📋 Creating all tables...")
            db.create_all()
            
            print("✅ Database tables created successfully!")
            
            # Load sample data
            print("📦 Loading sample data...")
            from sample_data import create_sample_data
            create_sample_data()
            
            print("✅ Sample data loaded successfully!")
            return True
            
        except Exception as e:
            print(f"❌ Error initializing database: {e}")
            return False

def main():
    print("🏔️  Nepal Tourism API - Database Initialization")
    print("=" * 60)
    
    # Check if we're in the right directory
    if not os.path.exists('app.py'):
        print("❌ Error: app.py not found. Please run this from the api directory.")
        sys.exit(1)
    
    # Initialize database
    if init_database():
        print("\n🎉 Database initialization complete!")
        print("\n📋 Next steps:")
        print("1. Start the API server: python app.py")
        print("2. Test the API: curl http://localhost:5000/api/health")
        print("3. View API documentation: http://localhost:5000/api/v1")
    else:
        print("\n❌ Database initialization failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()
