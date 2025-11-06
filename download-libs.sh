#!/bin/bash

echo "================================================"
echo "  Downloading JavaScript Libraries"
echo "================================================"
echo ""

# Create directory if it doesn't exist
mkdir -p src/main/resources/static/js

echo "Downloading SockJS..."
curl -L -o src/main/resources/static/js/sockjs.min.js \
  https://cdn.jsdelivr.net/npm/sockjs-client@1.6.1/dist/sockjs.min.js

echo "Downloading STOMP.js..."
curl -L -o src/main/resources/static/js/stomp.min.js \
  https://cdn.jsdelivr.net/npm/@stomp/stompjs@6.1.2/bundles/stomp.umd.min.js

echo ""
echo "✅ Done! Libraries downloaded successfully."
echo ""

