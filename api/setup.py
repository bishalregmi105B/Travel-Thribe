#!/usr/bin/env python3

"""
Quick setup script for Nepal Tourism API
"""

import subprocess
import sys
import os

def install_dependencies():
    """Install Python dependencies"""
    print("📦 Installing Python dependencies...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed successfully!")
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False
    return True

def create_env_file():
    """Create .env file if it doesn't exist"""
    if os.path.exists('.env'):
        print("📄 .env file already exists")
        return
    
    print("📄 Creating .env file...")
    env_content = """# Database Configuration
DATABASE_URL=mysql+pymysql://root:password@localhost/tourism_db

# Flask Configuration
SECRET_KEY=your-super-secret-key-change-in-production
FLASK_ENV=development

# API Configuration
API_VERSION=v1
"""
    
    with open('.env', 'w') as f:
        f.write(env_content)
    
    print("✅ .env file created! Please update with your database credentials.")

def main():
    print("🏔️  Nepal Tourism API Setup")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not os.path.exists('requirements.txt'):
        print("❌ Error: requirements.txt not found. Please run this from the api directory.")
        sys.exit(1)
    
    # Install dependencies
    if not install_dependencies():
        sys.exit(1)
    
    # Create .env file
    create_env_file()
    
    print("\n🎉 Setup complete!")
    print("\n📋 Next steps:")
    print("1. Update .env file with your database credentials")
    print("2. Create your MySQL database: CREATE DATABASE tourism_db;")
    print("3. Import the schema: mysql -u root -p tourism_db < '../-- Tourism Site Database Schema.sql'")
    print("4. Run the API: python app.py")
    print("\n📖 For detailed instructions, see README.md")

if __name__ == "__main__":
    main()
