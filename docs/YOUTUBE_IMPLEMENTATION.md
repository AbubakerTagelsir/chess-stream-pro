# Enhanced YouTube Service Implementation

This file shows how to implement real YouTube API integration.

## 1. Install Required Dependencies

```bash
npm install googleapis @google-cloud/local-auth google-auth-library
```

## 2. Enhanced YouTube Service

```typescript
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

export class YouTubeService {
  private static instance: YouTubeService;
  private youtube: any;
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.YOUTUBE_CLIENT_ID,
      process.env.YOUTUBE_CLIENT_SECRET,
      process.env.YOUTUBE_REDIRECT_URI
    );

    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client
    });
  }

  public static getInstance(): YouTubeService {
    if (!YouTubeService.instance) {
      YouTubeService.instance = new YouTubeService();
    }
    return YouTubeService.instance;
  }

  // Set OAuth tokens
  setCredentials(tokens: any) {
    this.oauth2Client.setCredentials(tokens);
  }

  // Get OAuth URL
  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/youtube',
      'https://www.googleapis.com/auth/youtube.force-ssl'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes
    });
  }

  // Exchange code for tokens
  async getTokens(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    return tokens;
  }

  // Create live broadcast
  async createLiveBroadcast(title: string, description: string): Promise<any> {
    try {
      const response = await this.youtube.liveBroadcasts.insert({
        part: ['snippet', 'status'],
        requestBody: {
          snippet: {
            title,
            description,
            scheduledStartTime: new Date().toISOString()
          },
          status: {
            privacyStatus: 'public'
          }
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error creating broadcast:', error);
      throw error;
    }
  }

  // Create live stream
  async createLiveStream(title: string): Promise<any> {
    try {
      const response = await this.youtube.liveStreams.insert({
        part: ['snippet', 'cdn'],
        requestBody: {
          snippet: {
            title
          },
          cdn: {
            format: '1080p',
            ingestionType: 'rtmp'
          }
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error creating stream:', error);
      throw error;
    }
  }

  // Bind stream to broadcast
  async bindStreamToBroadcast(broadcastId: string, streamId: string): Promise<any> {
    try {
      const response = await this.youtube.liveBroadcasts.bind({
        part: ['id', 'contentDetails'],
        id: broadcastId,
        streamId: streamId
      });

      return response.data;
    } catch (error) {
      console.error('Error binding stream:', error);
      throw error;
    }
  }

  // Start broadcast
  async startBroadcast(broadcastId: string): Promise<any> {
    try {
      const response = await this.youtube.liveBroadcasts.transition({
        part: ['status'],
        id: broadcastId,
        broadcastStatus: 'live'
      });

      return response.data;
    } catch (error) {
      console.error('Error starting broadcast:', error);
      throw error;
    }
  }

  // Stop broadcast
  async stopBroadcast(broadcastId: string): Promise<any> {
    try {
      const response = await this.youtube.liveBroadcasts.transition({
        part: ['status'],
        id: broadcastId,
        broadcastStatus: 'complete'
      });

      return response.data;
    } catch (error) {
      console.error('Error stopping broadcast:', error);
      throw error;
    }
  }

  // Get live chat messages
  async getLiveChatMessages(liveChatId: string): Promise<any> {
    try {
      const response = await this.youtube.liveChatMessages.list({
        part: ['snippet', 'authorDetails'],
        liveChatId
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching chat messages:', error);
      throw error;
    }
  }

  // Get broadcast statistics
  async getBroadcastStats(broadcastId: string): Promise<any> {
    try {
      const response = await this.youtube.liveBroadcasts.list({
        part: ['statistics'],
        id: broadcastId
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching broadcast stats:', error);
      throw error;
    }
  }
}
```

## 3. Authentication API Route

Create `/src/app/api/auth/youtube/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/services/youtube';

export async function GET(request: NextRequest) {
  const youtubeService = YouTubeService.getInstance();
  const authUrl = youtubeService.getAuthUrl();
  
  return NextResponse.redirect(authUrl);
}
```

Create `/src/app/api/auth/youtube/callback/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/services/youtube';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'No authorization code' }, { status: 400 });
  }

  try {
    const youtubeService = YouTubeService.getInstance();
    const tokens = await youtubeService.getTokens(code);
    
    // Store tokens securely (database/session)
    // For demo, redirect to admin with success
    return NextResponse.redirect('/admin?auth=success');
  } catch (error) {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
```

## 4. Complete Broadcast Flow

```typescript
// Complete workflow for creating and starting a live broadcast
async function createCompleteBroadcast(title: string, description: string) {
  const youtubeService = YouTubeService.getInstance();
  
  try {
    // 1. Create broadcast
    const broadcast = await youtubeService.createLiveBroadcast(title, description);
    
    // 2. Create stream
    const stream = await youtubeService.createLiveStream(`${title} - Stream`);
    
    // 3. Bind stream to broadcast
    await youtubeService.bindStreamToBroadcast(broadcast.id, stream.id);
    
    // 4. Return stream key for OBS/streaming software
    return {
      broadcastId: broadcast.id,
      streamKey: stream.cdn.ingestionInfo.streamName,
      streamUrl: stream.cdn.ingestionInfo.ingestionAddress,
      watchUrl: `https://youtube.com/watch?v=${broadcast.id}`
    };
  } catch (error) {
    console.error('Failed to create broadcast:', error);
    throw error;
  }
}
```

## 5. Enhanced Broadcast API Route

Update `/src/app/api/broadcast/route.ts`:

```typescript
import { YouTubeService } from '@/services/youtube-enhanced';

// ... existing code ...

case 'create-full':
  const { title, description } = request.body;
  const broadcastData = await createCompleteBroadcast(title, description);
  
  return NextResponse.json({
    success: true,
    broadcast: broadcastData
  });
```

## Testing Steps

1. **Set up credentials** in `.env.local`
2. **Visit** `/api/auth/youtube` to authenticate
3. **Grant permissions** for your YouTube channel
4. **Test broadcast creation** via admin dashboard
5. **Use OBS Studio** with the provided stream key
6. **Monitor** broadcast status and viewer count

## Production Considerations

- Store OAuth tokens securely in database
- Implement token refresh logic
- Handle rate limiting gracefully  
- Add proper error handling and logging
- Test with YouTube's sandbox environment first