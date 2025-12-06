import requests
from ltr_evaluation import ltrEval
from travel_info import travelInfoProvider as getTravelInfo

def getWeather(city: str) -> str:
    api_key = "demo"
    
    try:
        url = f"http://wttr.in/{city}?format=%C+%t+%w+%h"
        response = requests.get(url, timeout=5)
        
        if response.status_code == 200:
            weather_data = response.text.strip()
            return f"Weather in {city}: {weather_data}"
        else:
            return f"Could not fetch weather for {city}"
    except Exception as e:
        return f"Error fetching weather: {str(e)}"

def ltrEvalTool(expr: str) -> str:
    try:
        result = ltrEval(expr)
        return str(result)
    except Exception as e:
        return f"Error: {str(e)}"

def travelInfoTool(countryFrom: str, countryTo: str, currencyCodeFrom: str, currencyCodeTo: str) -> str:
    try:
        result = getTravelInfo(countryFrom, countryTo, currencyCodeFrom, currencyCodeTo)
        return str(result)
    except Exception as e:
        return f"Error: {str(e)}"

# Available tools mapping
TOOLS = {
    "getWeather": {
        "function": getWeather,
        "description": "Get weather information for a city. Usage: getWeather(city_name)"
    },
    "ltrEval": {
        "function": ltrEvalTool,
        "description": "Evaluate mathematical expression from left to right. Usage: ltrEval(expression)"
    },
    "travelInfo": {
        "function": travelInfoTool,
        "description": "Get travel information including exchange rate between two countries. Usage: travelInfo(countryFrom, countryTo, currencyCodeFrom, currencyCodeTo)"
    }
}


