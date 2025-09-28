import { NextRequest, NextResponse } from 'next/server';

// In a real application, this would store votes in a database
let votes: Array<{
  id: string;
  gameId: string;
  ipAddress: string;
  timestamp: Date;
}> = [];

export async function POST(request: NextRequest) {
  try {
    const { gameId } = await request.json();
    
    if (!gameId) {
      return NextResponse.json({
        success: false,
        error: 'Game ID is required'
      }, { status: 400 });
    }
    
    // Get IP address from headers
    const forwarded = request.headers.get('x-forwarded-for');
    const ipAddress = forwarded ? forwarded.split(',')[0] : 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    // Check if this IP has already voted for this game in the last 10 minutes
    const recentVote = votes.find(vote => 
      vote.gameId === gameId && 
      vote.ipAddress === ipAddress &&
      Date.now() - vote.timestamp.getTime() < 10 * 60 * 1000 // 10 minutes
    );
    
    if (recentVote) {
      return NextResponse.json({
        success: false,
        error: 'You have already voted for this game recently'
      }, { status: 400 });
    }
    
    // Add the vote
    const vote = {
      id: `vote-${Date.now()}-${Math.random()}`,
      gameId,
      ipAddress,
      timestamp: new Date()
    };
    
    votes.push(vote);
    
    // Clean up old votes (older than 1 hour)
    votes = votes.filter(vote => 
      Date.now() - vote.timestamp.getTime() < 60 * 60 * 1000
    );
    
    return NextResponse.json({
      success: true,
      vote
    });
  } catch (error) {
    console.error('Error processing vote:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process vote'
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Get vote counts by game ID
    const voteCounts = votes.reduce((acc, vote) => {
      acc[vote.gameId] = (acc[vote.gameId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return NextResponse.json({
      success: true,
      voteCounts,
      totalVotes: votes.length
    });
  } catch (error) {
    console.error('Error fetching votes:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch votes'
    }, { status: 500 });
  }
}