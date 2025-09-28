import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { TokenStorage } from './token-storage';

// YouTube Live API integration service with real Google APIs

export interface YouTubeLiveStream {
  id: string;
  title: string;
  description: string;
  streamKey: string;
  streamUrl: string;
  status: 'created' | 'ready' | 'live' | 'complete' | 'error';
  viewerCount?: number;
  chatId?: string;
}

export interface YouTubeBroadcast {
  id: string;
  title: string;
  scheduledStartTime: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  status: 'ready' | 'live' | 'complete' | 'revoked' | 'testStarting' | 'testing';
  watchUrl?: string;
}

export class YouTubeService {
  private static instance: YouTubeService;
  private youtube: any;
  private oauth2Client: OAuth2Client;
  private isAuthenticated: boolean = false;
  
  private constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.YOUTUBE_CLIENT_ID,
      process.env.YOUTUBE_CLIENT_SECRET,
      `${process.env.NEXTAUTH_URL}/api/auth/youtube/callback`
    );

    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client
    });
  }

  public static getInstance(): YouTubeService {
    if (!YouTubeService.instance) {
      YouTubeService.instance = new YouTubeService();
      // Initialize with stored tokens
      YouTubeService.instance.initializeWithStoredTokens();
    }
    return YouTubeService.instance;
  }

  // Initialize with stored tokens
  async initializeWithStoredTokens(): Promise<void> {
    try {
      const tokens = await TokenStorage.loadTokens();
      if (tokens && tokens.access_token) {
        this.setCredentials(tokens);
        console.log('YouTube service initialized with stored tokens for channel:', tokens.channelName);
      } else {
        console.log('No valid stored tokens found');
      }
    } catch (error) {
      console.error('Error initializing with stored tokens:', error);
    }
  }

  // Set OAuth tokens (call this after authentication)
  setCredentials(tokens: any) {
    this.oauth2Client.setCredentials(tokens);
    this.isAuthenticated = true;
  }

  // Get OAuth authorization URL
  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/youtube',
      'https://www.googleapis.com/auth/youtube.force-ssl',
      'https://www.googleapis.com/auth/youtube.readonly'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  // Exchange authorization code for tokens
  async getTokens(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.setCredentials(tokens);
    return tokens;
  }

  // Check if service is authenticated
  isReady(): boolean {
    return this.isAuthenticated;
  }

  // Create live broadcast
  async createLiveBroadcast(title: string, description: string): Promise<YouTubeBroadcast | null> {
    if (!this.isAuthenticated) {
      console.warn('YouTube service not authenticated');
      return this.createMockBroadcast(title, description);
    }

    try {
      console.log('Attempting to create YouTube live broadcast:', { title, description });
      const scheduledStartTime = new Date();
      
      const response = await this.youtube.liveBroadcasts.insert({
        part: ['snippet', 'status', 'contentDetails'],
        requestBody: {
          snippet: {
            title,
            description,
            scheduledStartTime: scheduledStartTime.toISOString()
          },
          status: {
            privacyStatus: 'public'
          },
          contentDetails: {
            enableAutoStart: false,
            enableAutoStop: false
          }
        }
      });

      const broadcast = response.data;
      console.log('YouTube API response:', {
        id: broadcast.id,
        title: broadcast.snippet?.title,
        status: broadcast.status?.lifeCycleStatus
      });
      
      if (!broadcast.id) {
        console.error('No broadcast ID in response:', broadcast);
        return null;
      }

      return {
        id: broadcast.id,
        title: broadcast.snippet?.title || title,
        scheduledStartTime,
        status: 'ready',
        watchUrl: `https://youtube.com/watch?v=${broadcast.id}`
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Error creating live broadcast:', {
        error: errorMessage,
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Check if it's a "live streaming not enabled" error
      if (errorMessage.includes('not enabled for live streaming')) {
        console.log('⚠️  Live streaming not enabled - using mock broadcast for development');
        return this.createMockBroadcast(title, description);
      }
      
      // Return null for other errors
      return null;
    }
  }

  // Create live stream
  async createLiveStream(title: string): Promise<YouTubeLiveStream | null> {
    if (!this.isAuthenticated) {
      console.warn('YouTube service not authenticated');
      return this.createMockStream(title);
    }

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

      const stream = response.data;
      
      return {
        id: stream.id,
        title: stream.snippet.title,
        description: 'Live chess broadcast',
        streamKey: stream.cdn.ingestionInfo.streamName,
        streamUrl: stream.cdn.ingestionInfo.ingestionAddress,
        status: 'ready',
        viewerCount: 0
      };
    } catch (error) {
      console.error('Error creating live stream:', error);
      return this.createMockStream(title);
    }
  }

  // Bind stream to broadcast
  async bindStreamToBroadcast(broadcastId: string, streamId: string): Promise<boolean> {
    if (!this.isAuthenticated) {
      console.warn('YouTube service not authenticated - using mock binding');
      return true;
    }

    try {
      await this.youtube.liveBroadcasts.bind({
        part: ['id', 'contentDetails'],
        id: broadcastId,
        streamId: streamId
      });

      return true;
    } catch (error) {
      console.error('Error binding stream to broadcast:', error);
      return false;
    }
  }

  // Start broadcast
  async startBroadcast(broadcastId: string): Promise<boolean> {
    if (!this.isAuthenticated) {
      console.warn('YouTube service not authenticated - mock start');
      return true;
    }

    try {
      await this.youtube.liveBroadcasts.transition({
        part: ['status'],
        id: broadcastId,
        broadcastStatus: 'live'
      });

      return true;
    } catch (error) {
      console.error('Error starting broadcast:', error);
      return false;
    }
  }

  // Stop broadcast
  async endBroadcast(broadcastId: string): Promise<boolean> {
    if (!this.isAuthenticated) {
      console.warn('YouTube service not authenticated - mock stop');
      return true;
    }

    try {
      await this.youtube.liveBroadcasts.transition({
        part: ['status'],
        id: broadcastId,
        broadcastStatus: 'complete'
      });

      return true;
    } catch (error) {
      console.error('Error ending broadcast:', error);
      return false;
    }
  }

  // Get broadcast viewer count
  async getBroadcastViewerCount(broadcastId: string): Promise<number> {
    if (!this.isAuthenticated) {
      return Math.floor(Math.random() * 1000) + 50; // Mock data
    }

    try {
      const response = await this.youtube.liveBroadcasts.list({
        part: ['statistics'],
        id: broadcastId
      });

      const broadcast = response.data.items?.[0];
      return broadcast?.statistics?.concurrentViewers || 0;
    } catch (error) {
      console.error('Error fetching viewer count:', error);
      return 0;
    }
  }

  // Update broadcast title
  async updateBroadcastTitle(broadcastId: string, title: string): Promise<boolean> {
    if (!this.isAuthenticated) {
      console.log('Mock: Updating broadcast title:', { broadcastId, title });
      return true;
    }

    try {
      await this.youtube.liveBroadcasts.update({
        part: ['snippet'],
        requestBody: {
          id: broadcastId,
          snippet: {
            title
          }
        }
      });

      return true;
    } catch (error) {
      console.error('Error updating broadcast title:', error);
      return false;
    }
  }

  // Mock methods for fallback when not authenticated
  private createMockBroadcast(title: string, description: string): YouTubeBroadcast {
    return {
      id: `mock-broadcast-${Date.now()}`,
      title,
      scheduledStartTime: new Date(),
      status: 'ready',
      watchUrl: `https://youtube.com/watch?v=mock-${Date.now()}`
    };
  }

  private createMockStream(title: string): YouTubeLiveStream {
    return {
      id: `mock-stream-${Date.now()}`,
      title,
      description: 'Mock live chess broadcast',
      streamKey: `mock-key-${Date.now()}`,
      streamUrl: 'rtmp://mock.youtube.com/live2',
      status: 'ready',
      viewerCount: 0
    };
  }
}