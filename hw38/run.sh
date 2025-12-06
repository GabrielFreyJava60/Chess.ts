#!/bin/bash
# Script to run Phi-3 assistant with raunchy jokes

echo "🤖 Starting Phi-3 Assistant with Raunchy Jokes..."
echo ""

# Check Python installation
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.10+"
    exit 1
fi

# Check dependencies
echo "📦 Checking dependencies..."
if ! python3 -c "import requests" 2>/dev/null; then
    echo "📥 Installing dependencies..."
    pip3 install -r requirements.txt
fi

# Check Ollama
echo "🔍 Checking Ollama..."
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Ollama is not running or unavailable on localhost:11434"
    echo "💡 Start Ollama and make sure phi3 model is installed:"
    echo "   ollama pull phi3"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "✅ All checks passed!"
echo ""
echo "🚀 Starting assistant..."
echo ""

# Run assistant
python3 main.py

