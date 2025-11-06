#!/bin/bash

# Heroku Deployment Script for Multiplayer Drawing Game
# Make sure you have Heroku CLI installed and are logged in

echo "🚀 Deploying Multiplayer Drawing Game to Heroku..."
echo ""

# Check if Heroku CLI is installed
if ! command -v heroku &> /dev/null
then
    echo "❌ Heroku CLI is not installed."
    echo "📥 Please install it from: https://devcenter.heroku.com/articles/heroku-cli"
    exit 1
fi

echo "✅ Heroku CLI found"
echo ""

# Check if user is logged in
if ! heroku auth:whoami &> /dev/null
then
    echo "🔐 Please login to Heroku..."
    heroku login
fi

echo "✅ Logged in to Heroku"
echo ""

# Ask for app name
read -p "Enter your Heroku app name (or press Enter to generate one): " APP_NAME

if [ -z "$APP_NAME" ]
then
    echo "📝 Creating Heroku app with auto-generated name..."
    heroku create
else
    echo "📝 Creating Heroku app: $APP_NAME..."
    heroku create $APP_NAME
fi

echo ""
echo "✅ Heroku app created"
echo ""

# Build the application
echo "🔨 Building application with Maven..."
mvn clean package -DskipTests

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix errors and try again."
    exit 1
fi

echo "✅ Build successful"
echo ""

# Initialize git if not already initialized
if [ ! -d .git ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit for Heroku deployment"
fi

# Deploy to Heroku
echo "🚀 Deploying to Heroku..."
git push heroku main || git push heroku master

if [ $? -ne 0 ]; then
    echo "❌ Deployment failed."
    echo "💡 Try running: git push heroku main --force"
    exit 1
fi

echo ""
echo "✅ Deployment successful!"
echo ""
echo "🌐 Opening your app in browser..."
heroku open

echo ""
echo "📊 To view logs, run: heroku logs --tail"
echo "🔧 To restart the app, run: heroku restart"
echo ""
echo "✨ Deployment complete! Your game is now live! ✨"

