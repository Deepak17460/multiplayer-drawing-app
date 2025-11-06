#!/bin/bash

echo "========================================"
echo " MultiPlayer Game Platform Launcher"
echo "========================================"
echo ""

# Check if Maven is installed
if ! command -v mvn &> /dev/null
then
    echo "❌ [ERROR] Maven is not installed!"
    echo ""
    echo "Please install Maven first:"
    echo ""
    echo "For Ubuntu/Debian:"
    echo "  sudo apt update"
    echo "  sudo apt install maven"
    echo ""
    echo "For Fedora/RHEL:"
    echo "  sudo dnf install maven"
    echo ""
    echo "For Arch:"
    echo "  sudo pacman -S maven"
    echo ""
    echo "Then run this script again."
    echo ""
    exit 1
fi

echo "✅ [OK] Maven found!"
echo ""

# Check if JavaScript libraries exist
if [ ! -f "src/main/resources/static/js/sockjs.min.js" ]; then
    echo "⚠️  [WARNING] JavaScript libraries not found!"
    echo "Downloading libraries..."
    chmod +x download-libs.sh
    ./download-libs.sh
fi

echo "✅ [OK] JavaScript libraries present!"
echo ""

echo "Building and running the application..."
echo "This may take a few moments on first run..."
echo ""

# Run Maven Spring Boot
mvn spring-boot:run

