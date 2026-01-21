#!/bin/bash

# Cleanup script to kill processes on ports used by the dev environment
# Ports: 3000 (Vite), 3060 (Express), 5020 (AG Agent)

echo "🧹 Cleaning up ports..."

# Function to kill process on a port
kill_port() {
  local port=$1
  local pids=$(lsof -ti:$port 2>/dev/null)
  
  if [ -n "$pids" ]; then
    echo "  Killing process(es) on port $port: $pids"
    kill -9 $pids 2>/dev/null
  fi
}

# Kill processes on all required ports
kill_port 3000
kill_port 3060
kill_port 5020

echo "✅ Port cleanup complete"
