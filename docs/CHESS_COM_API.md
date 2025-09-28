# Chess.com API Integration Guide

## Overview
Chess.com provides a public API that doesn't require authentication for basic data access. Our application already uses these endpoints:

## Available Endpoints (No Auth Required)

### Player Data
- `GET https://api.chess.com/pub/player/{username}` - Player profile
- `GET https://api.chess.com/pub/player/{username}/stats` - Player statistics
- `GET https://api.chess.com/pub/player/{username}/games/to-move` - Current games

### Game Data
- `GET https://api.chess.com/pub/player/{username}/games/{year}/{month}` - Monthly games
- `GET https://api.chess.com/pub/player/{username}/games/archives` - Available archives

### Tournament Data
- `GET https://api.chess.com/pub/tournament/{url-ID}` - Tournament details
- `GET https://api.chess.com/pub/tournament/{url-ID}/round/{round}` - Round details

## Rate Limits
- No authentication required
- Rate limited to prevent abuse
- Recommended: 1 request per second per IP

## Current Implementation Status
✅ Player profile fetching
✅ Player statistics
✅ Basic game data structure
⚠️ Live game detection (limited by API)
❌ Tournament live games (requires web scraping or alternative)

## Limitations & Solutions

### 1. Live Game Detection
**Problem**: Chess.com API doesn't provide real-time live game status
**Solutions**:
- Use `to-move` endpoint to find active games
- Check game timestamps for recent activity
- Implement web scraping for Titled Tuesday events
- Use Chess.com's PubSub API (requires partnership agreement)

### 2. Tournament Games
**Problem**: No direct API for live tournament games
**Solutions**:
- Parse tournament pages directly
- Use community APIs like lichess.org for tournaments
- Implement Chess.com partnership for advanced access

## Enhancement Recommendations

### 1. Add Lichess.org Integration
Lichess has a more comprehensive API for live games:
```typescript
// Alternative: Lichess TV API
const lichessGames = await fetch('https://lichess.org/api/tv/channels');
```

### 2. Implement Caching
```typescript
// Add Redis/memory cache for player data
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
```

### 3. Web Scraping for Live Events
```typescript
// For Titled Tuesday and other events
import puppeteer from 'puppeteer';
// Scrape https://www.chess.com/tournaments
```

## Testing Current Integration
The application includes sample data and works with Chess.com's public API. Test by:
1. Adding real player usernames in the API
2. Checking console logs for API responses
3. Monitoring rate limits in network tab