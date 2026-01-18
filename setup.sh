#!/bin/bash

echo "========================================"
echo "AI Real Estate Valuation System Setup"
echo "========================================"
echo

echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    exit 1
fi

echo
echo "Dependencies installed successfully!"
echo
echo "Starting development server..."
echo "The application will open in your browser at http://localhost:3000"
echo
echo "Press Ctrl+C to stop the server"
echo

npm start

