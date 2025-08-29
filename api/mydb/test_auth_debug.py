#!/usr/bin/env python3
"""
Authentication Debug Script
Test the authentication flow end-to-end
"""

import requests
import json
import sys

def test_authentication_flow():
    """Test the complete authentication flow"""
    BASE_URL = "http://localhost:5000/api/v1"
    
    print("=== Authentication Flow Test ===")
    
    # Test 1: Register a test user
    print("\n1. Testing user registration...")
    register_data = {
        "first_name": "Test",
        "last_name": "User", 
        "email": "test@example.com",
        "password": "TestPassword123",
        "confirm_password": "TestPassword123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=register_data)
        print(f"Registration Status: {response.status_code}")
        
        if response.status_code == 201:
            register_result = response.json()
            print("✅ Registration successful")
            print(f"Token: {register_result['token'][:30]}...")
            token = register_result['token']
        elif response.status_code == 400 and "already registered" in response.text:
            # User already exists, try to login
            print("User already exists, trying login...")
            login_data = {
                "email": "test@example.com", 
                "password": "TestPassword123"
            }
            login_response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
            if login_response.status_code == 200:
                login_result = login_response.json()
                print("✅ Login successful")
                token = login_result['token']
            else:
                print(f"❌ Login failed: {login_response.text}")
                return False
        else:
            print(f"❌ Registration failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False

    # Test 2: Verify token
    print("\n2. Testing token verification...")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.post(f"{BASE_URL}/auth/verify-token", headers=headers)
        print(f"Token verification status: {response.status_code}")
        if response.status_code == 200:
            print("✅ Token verification successful")
        else:
            print(f"❌ Token verification failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Token verification error: {e}")
        return False

    # Test 3: Test protected route (user booking creation)
    print("\n3. Testing protected route (booking creation)...")
    booking_data = {
        "booking_type": "place_entry",
        "service_id": 21,  # Use valid place ID (Rara Lake)
        "guest_count": 2,
        "check_in_date": "2025-02-01",
        "contact_name": "Test User",
        "contact_email": "test@example.com"
    }
    
    try:
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        response = requests.post(f"{BASE_URL}/bookings/user", json=booking_data, headers=headers)
        print(f"Booking creation status: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 201:
            print("✅ Booking creation successful - Authentication working correctly!")
            return True
        elif response.status_code == 401:
            print("❌ Authentication failed on protected route")
            print(f"Error details: {response.json()}")
            return False
        else:
            print(f"⚠️  Booking creation failed with status {response.status_code}")
            print(f"This might be a different issue: {response.text}")
            return True  # Authentication might be working, just other validation issues
            
    except Exception as e:
        print(f"❌ Booking creation error: {e}")
        return False

def test_cors_headers():
    """Test CORS headers specifically"""
    print("\n=== CORS Headers Test ===")
    BASE_URL = "http://localhost:5000/api/v1"
    
    try:
        # Test OPTIONS request
        response = requests.options(f"{BASE_URL}/bookings/user")
        print(f"OPTIONS request status: {response.status_code}")
        print("CORS Headers:")
        cors_headers = {k: v for k, v in response.headers.items() if 'cors' in k.lower() or 'access-control' in k.lower()}
        for header, value in cors_headers.items():
            print(f"  {header}: {value}")
            
        if 'Access-Control-Allow-Headers' in response.headers:
            allowed_headers = response.headers['Access-Control-Allow-Headers']
            if 'Authorization' in allowed_headers:
                print("✅ Authorization header is allowed by CORS")
            else:
                print("❌ Authorization header NOT allowed by CORS")
                print(f"Allowed headers: {allowed_headers}")
        
    except Exception as e:
        print(f"❌ CORS test error: {e}")

if __name__ == "__main__":
    print("Starting Authentication Debug Tests...")
    print("Make sure the Flask API server is running on localhost:5000")
    
    # Test CORS first
    test_cors_headers()
    
    # Test authentication flow
    success = test_authentication_flow()
    
    if success:
        print("\n🎉 Authentication tests completed successfully!")
        print("The 401 error should now be resolved.")
    else:
        print("\n💥 Authentication tests failed!")
        print("Please check the server logs for more details.")
    
    sys.exit(0 if success else 1)
