# YouTube Live API Integration Guide

## Overview
YouTube Live Streaming API allows you to create, manage, and monitor live broadcasts programmatically.

## Prerequisites
- Google Cloud Platform account
- YouTube channel with live streaming enabled
- Channel must be verified and have no live streaming restrictions in the past 90 days

## Step-by-Step Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable billing (required for YouTube API)

### 2. Enable YouTube APIs

1. Navigate to **APIs & Services > Library**
2. Enable these APIs:
   - **YouTube Data API v3**
   - **YouTube Analytics API** (optional)
   - **YouTube Reporting API** (optional)

### 3. Create Credentials

#### Option A: API Key (Read-only access)
1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > API Key**
3. Restrict the key to YouTube APIs
4. Add to your `.env.local`:
```env
YOUTUBE_API_KEY=your_api_key_here
```

#### Option B: OAuth 2.0 (Full access for live streaming)
1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth 2.0 Client ID**
3. Configure OAuth consent screen first if prompted
4. Choose **Web Application**
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/youtube`
   - `https://yourdomain.com/api/auth/callback/youtube`
6. Download the client configuration JSON

### 4. Configure OAuth Consent Screen

1. Go to **APIs & Services > OAuth consent screen**
2. Choose **External** (unless you have Google Workspace)
3. Fill required fields:
   - App name: "Chess Stream Pro"
   - User support email
   - Developer contact information
4. Add scopes:
   - `https://www.googleapis.com/auth/youtube`
   - `https://www.googleapis.com/auth/youtube.force-ssl`
   - `https://www.googleapis.com/auth/youtube.readonly`

### 5. Environment Variables

Add to your `.env.local`:
```env
# YouTube API Configuration
YOUTUBE_API_KEY=your_api_key_here
YOUTUBE_CLIENT_ID=your_client_id_here
YOUTUBE_CLIENT_SECRET=your_client_secret_here
YOUTUBE_REDIRECT_URI=http://localhost:3000/api/auth/callback/youtube

# YouTube Channel Configuration
YOUTUBE_CHANNEL_ID=your_channel_id_here
```

## Required Scopes

```javascript
const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl',
  'https://www.googleapis.com/auth/youtube.readonly'
];
```

## Key API Endpoints

### 1. Create Live Broadcast
```http
POST https://www.googleapis.com/youtube/v3/liveBroadcasts
```

### 2. Create Live Stream
```http
POST https://www.googleapis.com/youtube/v3/liveStreams
```

### 3. Bind Stream to Broadcast
```http
PUT https://www.googleapis.com/youtube/v3/liveBroadcasts/bind
```

### 4. Start/Stop Broadcast
```http
POST https://www.googleapis.com/youtube/v3/liveBroadcasts/transition
```

## Implementation Status

Current implementation in `src/services/youtube.ts`:
- ✅ Service class structure
- ✅ Mock broadcast creation
- ✅ Mock stream management
- ❌ Real API authentication
- ❌ OAuth flow implementation
- ❌ Live stream binding

## Next Steps for Full Integration

### 1. Install YouTube API Client
```bash
npm install googleapis @google-cloud/local-auth
```

### 2. Update YouTube Service
The service needs OAuth authentication and real API calls.

### 3. Add Authentication Route
Create `/api/auth/youtube/callback` for OAuth flow.

### 4. Test Live Streaming
Requires actual YouTube channel with streaming enabled.

## Important Notes

### Rate Limits
- Quota: 10,000 units per day (default)
- Live streaming operations cost more units
- Request quota increase if needed

### Channel Requirements
- Channel must be verified
- No live streaming restrictions
- Good standing with YouTube policies

### Testing
- Use YouTube's test environments
- Test with private broadcasts first
- Monitor quota usage in Google Cloud Console

## Troubleshooting

### Common Issues
1. **"Live streaming not enabled"**: Verify channel requirements
2. **"Quota exceeded"**: Request quota increase or optimize calls
3. **"Invalid credentials"**: Check OAuth setup and scopes
4. **"Broadcast already exists"**: Handle existing broadcasts properly

### Debug Tips
- Enable detailed logging in Google Cloud Console
- Use YouTube API Explorer for testing
- Check OAuth consent screen configuration
- Verify redirect URIs match exactly