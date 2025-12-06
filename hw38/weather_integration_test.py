"""
Test file for weather integration
"""

from tools import getWeather

def test_weather():
    """Test weather function"""
    print("Testing weather function...")
    
    cities = ["London", "New York", "Moscow", "Tokyo"]
    
    for city in cities:
        print(f"\nTesting {city}:")
        result = getWeather(city)
        print(f"Result: {result}")

if __name__ == "__main__":
    test_weather()


