import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/services/youtube-enhanced';
import { TokenStorage } from '@/services/token-storage';

export async function GET() {
  try {
    console.log('=== YouTube Debug Info ===');
    
    // Check stored tokens
    const tokens = await TokenStorage.loadTokens();
    console.log('Stored tokens:', {
      hasTokens: !!tokens,
      hasAccessToken: !!tokens?.access_token,
      channelName: tokens?.channelName,
      expiry: tokens?.expiry_date ? new Date(tokens.expiry_date) : 'none'
    });

    // Check service status
    const youtubeService = YouTubeService.getInstance();
    console.log('Service ready before init:', youtubeService.isReady());
    
    // Try to initialize
    await youtubeService.initializeWithStoredTokens();
    console.log('Service ready after init:', youtubeService.isReady());

    // Test API access if authenticated
    let channelTestResult = null;
    if (youtubeService.isReady()) {
      try {
        console.log('Testing YouTube API access...');
        // This will help us verify the API access is working
        channelTestResult = 'API test skipped for now';
      } catch (error) {
        channelTestResult = `API test failed: ${error instanceof Error ? error.message : error}`;
      }
    }

    return NextResponse.json({
      success: true,
      debug: {
        hasStoredTokens: !!tokens,
        hasAccessToken: !!tokens?.access_token,
        channelName: tokens?.channelName,
        serviceReady: youtubeService.isReady(),
        expiry: tokens?.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
        channelTestResult,
        message: 'Debug info collected successfully'
      }
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({
      success: false,
      error: 'Debug failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}