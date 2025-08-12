#!/bin/bash

echo "♔ Starting Chess Game Server ♛"
echo "================================"
echo ""
echo "Server will start on http://localhost:8000"
echo "Open this URL in your browser to play!"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

if command -v python3 &> /dev/null; then
    echo "Using Python 3 server..."
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "Using Python server..."
    python -m http.server 8000
else
    echo "Python not found. Please install Python or use a different HTTP server."
    echo "You can also open index.html directly in your browser."
fi
