import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { TokenStorage } from '@/services/token-storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      console.error('OAuth error:', error);
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin?error=auth_cancelled`);
    }

    if (!code) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin?error=no_auth_code`);
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.YOUTUBE_CLIENT_ID,
      process.env.YOUTUBE_CLIENT_SECRET,
      `${process.env.NEXTAUTH_URL}/api/auth/youtube/callback`
    );

    // Exchange authorization code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Test the credentials by getting channel info
    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
    const channelResponse = await youtube.channels.list({
      part: ['snippet'],
      mine: true
    });

    const channelName = channelResponse.data.items?.[0]?.snippet?.title || 'Unknown';

    // Save tokens to file system (in production, use a database)
    await TokenStorage.saveTokens({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      scope: tokens.scope,
      token_type: tokens.token_type,
      expiry_date: tokens.expiry_date,
      channelName
    });

    console.log('YouTube authentication successful for channel:', channelName);
    console.log('Tokens saved successfully');
    
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin?auth=success&channel=${encodeURIComponent(channelName)}`);

  } catch (error) {
    console.error('YouTube authentication error:', error);
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/admin?error=auth_failed`);
  }
}