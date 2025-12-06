# HW 39 - Phi-3 Agent with Travel Info Tool 😏

## Description

AI assistant based on Ollama with Phi-3 model, integrated with tools for expression evaluation, weather retrieval, and travel information with currency exchange rates. **Special feature**: after every response, the assistant adds a raunchy programming joke! 😈

## Features

- 🧠 **Phi-3 model** via Ollama
- 🔧 **Tools**: LTR expression evaluation, weather retrieval, and travel info with exchange rates
- 😏 **Raunchy jokes** in every response
- 💬 **Interactive chat** with conversation history
- ⚡ **Loading animation** during processing
- 💱 **Currency exchange** rates via fixer.io API

## Requirements

- Python 3.10+
- Ollama with phi3 model on localhost:11434
- requests library

## Installation

1. Install Ollama:
   ```bash
   # macOS/Linux
   curl -fsSL https://ollama.com/install.sh | sh
   
   # Or download from https://ollama.com
   ```

2. Start Ollama and download phi3 model:
   ```bash
   ollama pull phi3
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

```bash
python3 main.py
```

## Example Interactions

**Weather Query:**
```
You: What is the weather in London?
Agent: Weather in London: Cloudy 10°C...

😏 Why are programmers such good lovers? They know how to properly handle exceptions in bed! 😏
```

**LTR Evaluation:**
```
You: Calculate (3 + 2) * 10
Agent: 50.0

😏 What algorithm does a prostitute use? O(n) - one client at a time! 😈
```

**Travel Info Query:**
```
You: Get travel info from USA to France
Agent: {'countryFrom': 'USA', 'countryTo': 'France', 'currencyCodeFrom': 'USD', 'currencyCodeTo': 'EUR', 'exchangeRate': 0.92}

😏 What do databases and beds have in common? Both can handle multiple connections simultaneously! 🔥
```

**General Question:**
```
You: Tell me about Python
Agent: Python is a high-level programming language...

😏 What's the sexiest programming language? Python - because everyone loves snakes! 🐍
```

## Files

- `main.py` - Phi-3 chat agent with tool routing
- `tools.py` - Available tools (getWeather, ltrEval, travelInfo)
- `travel_info.py` - Travel info provider with currency exchange (HW#39)
- `system_content.py` - System prompt with tool rules
- `thinking_dots.py` - Loading animation
- `ltr_evaluation.py` - LTR expression evaluator from HW#36
- `raunchy_jokes.py` - Raunchy programming jokes generator
- `travel_info_test.py` - Test file for travel info functionality
- `requirements.txt` - Python dependencies

## HW#39 Implementation

### New Features

1. **extractJSON(text: str, properties: list[str]) -> dict**
   - Universal function for extracting JSON from text
   - Can extract specific properties from JSON strings
   - Example: `extractJSON(text, ["tool", "arguments"])`

2. **getExchangeRate(codeFrom: str, codeTo: str, api_key: str) -> Optional[float]**
   - Gets exchange rate between two currencies using fixer.io API
   - Returns exchange rate or None if request fails
   - Requires fixer.io API key

3. **travelInfoProvider(countryFrom: str, countryTo: str, currencyCodeFrom: str, currencyCodeTo: str, api_key: str) -> dict**
   - Main function providing travel information
   - Returns dictionary with country names, currency codes, and exchange rate
   - Uses getExchangeRate internally

## Notes

⚠️ **Warning**: The assistant uses raunchy humor for entertainment. Use at your own risk and in appropriate environments! 😏

## License

MIT License

