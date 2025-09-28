#!/bin/bash

# Chess Stream Pro - API Setup Script
# This script helps you set up the required API integrations

echo "🏆 Chess Stream Pro - API Integration Setup"
echo "============================================="

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📄 Creating .env.local from template..."
    cp .env.example .env.local
    echo "✅ Created .env.local file"
else
    echo "📄 .env.local already exists"
fi

echo ""
echo "📹 YOUTUBE API SETUP"
echo "-------------------"
echo "1. Go to Google Cloud Console: https://console.cloud.google.com/"
echo "2. Create/select a project"
echo "3. Enable YouTube Data API v3"
echo "4. Create OAuth 2.0 credentials"
echo "5. Add your credentials to .env.local"
echo ""

echo "♟️  CHESS.COM API SETUP" 
echo "---------------------"
echo "✅ Chess.com public API is already configured!"
echo "- No authentication required for basic endpoints"
echo "- Current implementation fetches player data and games"
echo "- Rate limited to ~1 request per second"
echo ""

echo "🔧 DEVELOPMENT SETUP"
echo "-------------------"
echo "Run these commands to start development:"
echo "1. npm install (if not done already)"
echo "2. npm run dev"
echo "3. Open http://localhost:3000"
echo "4. Visit http://localhost:3000/admin for admin panel"
echo ""

echo "📝 CONFIGURATION CHECKLIST"
echo "-------------------------"
echo "[ ] Google Cloud Project created"
echo "[ ] YouTube Data API v3 enabled"
echo "[ ] OAuth 2.0 credentials created"
echo "[ ] Credentials added to .env.local"
echo "[ ] YouTube channel verified for live streaming"
echo "[ ] Test authentication at /api/auth/youtube"
echo ""

echo "🚀 TESTING YOUR SETUP"
echo "--------------------"
echo "1. Start the dev server: npm run dev"
echo "2. Open the app and try voting on games"
echo "3. Access admin panel at /admin"
echo "4. Check browser console for any API errors"
echo "5. Test YouTube auth (once credentials are set up)"
echo ""

echo "📚 DOCUMENTATION"
echo "---------------"
echo "Check these files for detailed setup:"
echo "- docs/CHESS_COM_API.md - Chess.com integration details"
echo "- docs/YOUTUBE_API.md - YouTube API setup guide"  
echo "- docs/YOUTUBE_IMPLEMENTATION.md - Implementation examples"
echo "- README.md - General project information"
echo ""

echo "✨ Your Chess Stream Pro application is ready for API integration!"
echo "Need help? Check the documentation or create an issue in the repository."