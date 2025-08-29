#!/usr/bin/env python3

import requests
import json

def test_api_image_url():
    """Test that the API returns image_url field in places."""
    try:
        response = requests.get('http://localhost:5000/api/v1/places?per_page=2')
        if response.status_code == 200:
            data = response.json()
            places = data.get('places', [])
            print(f"✅ API returned {len(places)} places")
            
            for i, place in enumerate(places[:2]):
                print(f"\nPlace {i+1}: {place.get('name', 'Unknown')}")
                print(f"  Image URL: {place.get('image_url', 'None')}")
                print(f"  Primary Image: {'Yes' if place.get('primary_image') else 'No'}")
                print(f"  Images Count: {len(place.get('images', []))}")
                print(f"  Has image_url field: {'image_url' in place}")
        else:
            print(f"❌ API request failed: {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error testing API: {e}")

if __name__ == "__main__":
    test_api_image_url()
