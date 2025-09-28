import { NextRequest, NextResponse } from 'next/server';
import { ChessComService } from '@/services/chess-com';

export async function GET() {
  try {
    const chessService = ChessComService.getInstance();
    
    // Get sample Titled Tuesday games (this includes mock data)
    const titledTuesdayGames = await chessService.getTitledTuesdayGames();
    
    // Try to get real games from popular players (but don't let errors block the response)
    const popularPlayers = ['magnuscarlsen', 'hikaru', 'gothamchess', 'chessbrah'];
    const allGames = [...titledTuesdayGames]; // Start with sample games
    
    for (const player of popularPlayers) {
      try {
        const games = await chessService.getPlayerCurrentGames(player);
        allGames.push(...games);
      } catch (playerError: any) {
        console.log(`Could not fetch games for ${player}:`, playerError?.message || 'Unknown error');
        // Continue with other players
      }
    }
    
    return NextResponse.json({
      success: true,
      games: allGames,
      total: allGames.length
    });
  } catch (error) {
    console.error('Error fetching games:', error);
    
    // Fallback: return at least the sample games
    const chessService = ChessComService.getInstance();
    const sampleGames = await chessService.getTitledTuesdayGames();
    
    return NextResponse.json({
      success: true,
      games: sampleGames,
      total: sampleGames.length,
      note: 'Using sample data due to API issues'
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { playerUsername } = await request.json();
    
    if (!playerUsername) {
      return NextResponse.json({
        success: false,
        error: 'Player username is required'
      }, { status: 400 });
    }
    
    const chessService = ChessComService.getInstance();
    const games = await chessService.getPlayerCurrentGames(playerUsername);
    
    return NextResponse.json({
      success: true,
      games
    });
  } catch (error) {
    console.error('Error fetching player games:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch player games'
    }, { status: 500 });
  }
}