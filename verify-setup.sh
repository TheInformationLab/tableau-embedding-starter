#!/bin/bash

# Tableau Embedding Demo - Setup Verification Script
# This script helps verify your local setup is correct

echo "🔍 Verifying Tableau Embedding Demo Setup..."
echo "=============================================="

# Check if we're in the right directory
if [ ! -f "README.md" ] || [ ! -f "frontend/index.html" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

echo "✅ Project root directory confirmed"

# Check for required files
echo ""
echo "📁 Checking required files..."

required_files=(
    "frontend/index.html"
    "frontend/styles.css" 
    "frontend/app.js"
    "frontend/config.example.js"
    "auth-server/package.json"
    "auth-server/server.js"
    "auth-server/.env.example"
    "docker/docker-compose.yml"
    "docker/nginx.conf"
)

missing_files=()
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file (missing)"
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -gt 0 ]; then
    echo ""
    echo "❌ Missing required files. Please check your repository."
    exit 1
fi

# Check if .env file exists
echo ""
echo "🔧 Checking configuration..."

if [ -f "auth-server/.env" ]; then
    echo "✅ auth-server/.env file exists"
    
    # Check if env vars are configured (not just placeholders)
    if grep -q "your_connected_app_client_id" "auth-server/.env"; then
        echo "⚠️  Warning: .env file contains placeholder values. Please update with your actual Connected App credentials."
    else
        echo "✅ .env file appears to be configured"
    fi
else
    echo "❌ auth-server/.env file missing"
    echo "   Run: cp auth-server/.env.example auth-server/.env"
    echo "   Then edit the .env file with your Connected App credentials"
fi

# Check Docker
echo ""
echo "🐳 Checking Docker..."

if command -v docker &> /dev/null; then
    echo "✅ Docker is installed"
    
    if docker info &> /dev/null; then
        echo "✅ Docker daemon is running"
    else
        echo "❌ Docker daemon is not running. Please start Docker Desktop."
    fi
else
    echo "❌ Docker is not installed. Please install Docker Desktop."
fi

if command -v docker-compose &> /dev/null; then
    echo "✅ Docker Compose is installed"
else
    echo "❌ Docker Compose is not installed"
fi

# Check config.js
echo ""
echo "⚙️  Checking frontend configuration..."

if [ -f "frontend/config.js" ]; then
    if grep -q "YOUR_TABLEAU_SITE\|YOUR_SITE_NAME\|YOUR_WORKBOOK\|YOUR_VIEW" "frontend/config.js"; then
        echo "⚠️  Warning: frontend/config.js contains placeholder values. Please replace:"
        echo "   - YOUR_TABLEAU_SITE with your Tableau Cloud site name"
        echo "   - YOUR_SITE_NAME, YOUR_WORKBOOK, YOUR_VIEW with your dashboard details"
    elif grep -q "#/site/" "frontend/config.js"; then
        echo "⚠️  Warning: VIZ_SRC uses browser format URL. For embedding, change:"
        echo "   - From: https://site.online.tableau.com/#/site/mysite/views/..."
        echo "   - To:   https://site.online.tableau.com/t/mysite/views/..."
        echo "   - Replace '#/site/' with '/t/' in your dashboard URL"
    else
        echo "✅ frontend/config.js appears to be configured"
    fi
else
    echo "❌ frontend/config.js file missing"
    echo "   Run: cp frontend/config.example.js frontend/config.js"
    echo "   Then edit the config.js file with your Tableau site details"
fi

echo ""
echo "📋 Summary:"
echo "==========="

if [ ${#missing_files[@]} -eq 0 ]; then
    echo "✅ All required files present"
else
    echo "❌ Missing files detected"
fi

if [ -f "auth-server/.env" ]; then
    echo "✅ Environment file exists"
else
    echo "❌ Environment file missing"
fi

if [ -f "frontend/config.js" ]; then
    echo "✅ Frontend config file exists"
else
    echo "❌ Frontend config file missing"
fi

if command -v docker &> /dev/null && docker info &> /dev/null; then
    echo "✅ Docker ready"
else
    echo "❌ Docker not ready"
fi

echo ""
echo "🚀 Next steps:"
echo "1. Ensure .env file is configured with your Connected App credentials"
echo "2. Create and configure frontend/config.js from config.example.js"  
echo "3. Run: cd docker && docker-compose up"
echo "4. Open: http://localhost:8088"
echo ""
echo "📖 For detailed instructions, see: INSTALLATION.md"