import { NextRequest, NextResponse } from 'next/server';
import { YouTubeService } from '@/services/youtube-enhanced';

let broadcastSettings: {
  isLive: boolean;
  currentGameId: string | null;
  currentBroadcastId: string | null;
  youtubeStreamKey: string;
  maxVotingDuration: number;
  autoSwitchEnabled: boolean;
  minimumVotesToSwitch: number;
} = {
  isLive: false,
  currentGameId: null,
  currentBroadcastId: null,
  youtubeStreamKey: 'demo-stream-key',
  maxVotingDuration: 5,
  autoSwitchEnabled: true,
  minimumVotesToSwitch: 10
};

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      settings: broadcastSettings
    });
  } catch (error) {
    console.error('Error fetching broadcast settings:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch broadcast settings'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, gameId, settings } = await request.json();
    const youtubeService = YouTubeService.getInstance();
    
    // Ensure service is initialized with stored tokens
    if (!youtubeService.isReady()) {
      await youtubeService.initializeWithStoredTokens();
    }
    
    switch (action) {
      case 'start':
        // Check if YouTube service is authenticated
        if (!youtubeService.isReady()) {
          return NextResponse.json({
            success: false,
            error: 'YouTube not connected. Please authenticate first.',
            needsAuth: true
          }, { status: 401 });
        }

        console.log('Creating YouTube broadcast...');
        const broadcast = await youtubeService.createLiveBroadcast(
          'Chess Stream Pro - Live Game',
          'Live chess game broadcast with viewer voting'
        );
        
        if (broadcast && broadcast.id) {
          broadcastSettings.isLive = true;
          broadcastSettings.currentGameId = gameId || null;
          broadcastSettings.currentBroadcastId = broadcast.id;
          
          console.log('Broadcast created successfully:', {
            id: broadcast.id,
            title: broadcast.title,
            watchUrl: broadcast.watchUrl
          });
          
          const isMockBroadcast = broadcast.id.startsWith('mock-');
          
          return NextResponse.json({
            success: true,
            settings: broadcastSettings,
            broadcast,
            message: isMockBroadcast 
              ? '🧪 Mock broadcast created! Enable YouTube Live Streaming for real broadcasts.'
              : `🎉 Real broadcast created! ID: ${broadcast.id}`
          });
        } else {
          console.error('Broadcast creation failed - no broadcast returned');
          return NextResponse.json({
            success: false,
            error: 'Failed to create YouTube broadcast. Please enable Live Streaming on your YouTube channel.',
            settings: broadcastSettings,
            helpUrl: 'https://support.google.com/youtube/answer/2474026'
          }, { status: 400 });
        }
        
      case 'stop':
        // End the YouTube broadcast if we have one
        if (broadcastSettings.currentBroadcastId) {
          try {
            await youtubeService.endBroadcast(broadcastSettings.currentBroadcastId);
            console.log('Broadcast ended:', broadcastSettings.currentBroadcastId);
          } catch (error) {
            console.error('Failed to end broadcast:', error);
          }
        }
        
        broadcastSettings.isLive = false;
        broadcastSettings.currentGameId = null;
        broadcastSettings.currentBroadcastId = null;
        
        return NextResponse.json({
          success: true,
          settings: broadcastSettings
        });
        
      case 'switch':
        if (gameId) {
          broadcastSettings.currentGameId = gameId;
          
          // Update YouTube broadcast title if we have an active broadcast
          if (broadcastSettings.currentBroadcastId) {
            try {
              const success = await youtubeService.updateBroadcastTitle(
                broadcastSettings.currentBroadcastId, 
                `Chess Stream Pro - Game: ${gameId}`
              );
              console.log('Broadcast title update result:', success);
            } catch (error) {
              console.error('Failed to update broadcast title:', error);
              // Don't fail the whole request if title update fails
            }
          }
        }
        
        return NextResponse.json({
          success: true,
          settings: broadcastSettings
        });
        
      case 'update-settings':
        if (settings) {
          broadcastSettings = { ...broadcastSettings, ...settings };
        }
        
        return NextResponse.json({
          success: true,
          settings: broadcastSettings
        });
        
      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action'
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Error managing broadcast:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to manage broadcast'
    }, { status: 500 });
  }
}