import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/services/youtube-enhanced';
import { TokenStorage } from '@/services/token-storage';

export async function GET() {
  try {
    const youtubeService = YouTubeService.getInstance();
    const tokens = await TokenStorage.loadTokens();
    
    // Try to initialize with stored tokens if not already authenticated
    if (!youtubeService.isReady() && tokens) {
      await youtubeService.initializeWithStoredTokens();
    }
    
    const isAuthenticated = youtubeService.isReady();
    const channelName = tokens?.channelName;
    
    return NextResponse.json({
      success: true,
      isAuthenticated,
      channelName,
      message: isAuthenticated 
        ? `YouTube service is authenticated and ready${channelName ? ` (Channel: ${channelName})` : ''}`
        : 'YouTube service is not authenticated. Please connect your YouTube account.'
    });
  } catch (error) {
    console.error('Error checking YouTube auth status:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to check authentication status'
    }, { status: 500 });
  }
}