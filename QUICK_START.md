# 🚀 Quick Start Guide - API Integrations

## TL;DR - Get Started in 5 Minutes

### ✅ Chess.com (Already Working!)
The Chess.com integration is **already working** with public APIs:
- ✅ Player profiles and ratings
- ✅ Game history access  
- ✅ Sample live games displayed
- ❌ Real-time live game detection (API limitation)

### 📹 YouTube API Setup (15 minutes)

#### Step 1: Google Cloud Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project: "Chess Stream Pro"
3. Enable **YouTube Data API v3**

#### Step 2: Create Credentials
1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth 2.0 Client ID**
3. Set up OAuth consent screen first
4. Add redirect URI: `http://localhost:3000/api/auth/callback/youtube`

#### Step 3: Configure Environment
```bash
# Copy template
cp .env.example .env.local

# Add your credentials to .env.local
YOUTUBE_CLIENT_ID=your_client_id_here
YOUTUBE_CLIENT_SECRET=your_client_secret_here
YOUTUBE_API_KEY=your_api_key_here
```

#### Step 4: Install Dependencies
```bash
npm install googleapis @google-cloud/local-auth google-auth-library
```

#### Step 5: Test Authentication
1. Visit: http://localhost:3000/admin
2. Click the "📹 Connect YouTube" button
3. Grant permissions to your YouTube channel
4. Should redirect back to admin panel with success message

## 🎯 Current Status

### What Works Now:
- ✅ Full UI with voting system
- ✅ Admin dashboard with controls
- ✅ Chess.com player data fetching
- ✅ Mock broadcast management
- ✅ Vote counting and display
- ✅ Real-time UI updates

### What Needs API Setup:
- 📹 Real YouTube broadcast creation
- 📹 Live stream management
- 📹 Actual viewer counts
- ♟️ Real-time live chess games (limited by Chess.com API)

## 🔄 Development Workflow

### Current Development (No APIs needed):
```bash
npm run dev
# App works with sample data
# Test all UI features
# Admin panel fully functional
```

### With YouTube API:
```bash
# 1. Set up credentials (steps above)
# 2. Update service implementation
# 3. Test real broadcasts
npm run dev
```

## 📊 API Limitations & Solutions

### Chess.com Limitations:
| Feature | Status | Solution |
|---------|--------|----------|
| Player Data | ✅ Working | Public API |
| Game History | ✅ Working | Public API |
| Live Games | ⚠️ Limited | Web scraping needed |
| Tournaments | ❌ Not available | Alternative: Lichess API |

### Recommended Enhancements:
1. **Add Lichess Integration** - Better live game API
2. **Web Scraping** - For Chess.com tournaments  
3. **Caching Layer** - Redis for better performance
4. **Database** - PostgreSQL for production data

## 🛠️ Quick Commands

```bash
# Run setup helper
./setup-apis.sh

# Start development
npm run dev

# Build for production  
npm run build

# Check for errors
npm run lint
```

## 🔗 Useful Links

- **Chess.com API Docs**: https://www.chess.com/news/view/published-data-api
- **YouTube API Docs**: https://developers.google.com/youtube/v3
- **Google Cloud Console**: https://console.cloud.google.com/
- **Lichess API** (Alternative): https://lichess.org/api

## ⚡ Ready to Go!

Your application is **fully functional** right now with:
- Beautiful UI for voting on chess games
- Complete admin dashboard
- Working Chess.com integration
- Mock YouTube broadcasting

Add YouTube credentials when you're ready for real live streaming! 🎥