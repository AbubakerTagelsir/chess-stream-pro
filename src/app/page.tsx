'use client';

import React, { useState, useEffect } from 'react';
import { GameCard } from '@/components/chess/GameCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useChessStore } from '@/store/chess';

import { Zap, Trophy, Users, Play } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Home() {
  const { 
    games, 
    setGames, 
    addVote, 
    getTopVotedGames, 
    getLiveGames,
    setLoading,
    isLoading 
  } = useChessStore();
  
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [currentBroadcast] = useState<string | null>(null);

  useEffect(() => {
    fetchGames();
    fetchVotes();
    
    // Fetch data every 30 seconds
    const interval = setInterval(() => {
      fetchGames();
      fetchVotes();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/games');
      const data = await response.json();
      
      if (data.success) {
        setGames(data.games);
      }
    } catch (error) {
      console.error('Error fetching games:', error);
      toast.error('Failed to fetch games');
    } finally {
      setLoading(false);
    }
  };

  const fetchVotes = async () => {
    try {
      const response = await fetch('/api/votes');
      const data = await response.json();
      
      if (data.success) {
        setVoteCounts(data.voteCounts);
      }
    } catch (error) {
      console.error('Error fetching votes:', error);
    }
  };

  const handleVote = async (gameId: string) => {
    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ gameId }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        addVote(data.vote);
        setVoteCounts((prev: Record<string, number>) => ({
          ...prev,
          [gameId]: (prev[gameId] || 0) + 1
        }));
        toast.success('Vote cast successfully!');
      } else {
        toast.error(data.error || 'Failed to vote');
      }
    } catch (error) {
      console.error('Error voting:', error);
      toast.error('Failed to cast vote');
    }
  };

  const liveGames = getLiveGames();
  const topVotedGames = getTopVotedGames();
  const totalVotes = Object.values(voteCounts).reduce((sum: number, count: number) => sum + count, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Chess Stream Pro</h1>
                <p className="text-sm text-gray-600">Live Chess Broadcasting with Community Voting</p>
              </div>
            </div>
            <Button className="flex items-center gap-2">
              <Play className="w-4 h-4" />
              Watch Live
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Live Games</p>
                  <p className="text-2xl font-bold">{liveGames.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Votes</p>
                  <p className="text-2xl font-bold">{totalVotes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Games</p>
                  <p className="text-2xl font-bold">{games.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Live Games Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-500" />
                  Live Games
                  {isLoading && <span className="text-sm text-gray-500">(Loading...)</span>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {liveGames.length > 0 ? (
                  <div className="space-y-4">
                    {liveGames.map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        onVote={handleVote}
                        isCurrentBroadcast={currentBroadcast === game.id}
                        voteCount={voteCounts[game.id] || 0}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {isLoading ? 'Loading games...' : 'No live games at the moment'}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Top Voted Games */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  Most Voted
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topVotedGames.slice(0, 3).length > 0 ? (
                  <div className="space-y-3">
                    {topVotedGames.slice(0, 3).map((game, index) => (
                      <div key={game.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className="w-6 h-6 rounded-full bg-yellow-100 text-yellow-800 text-xs flex items-center justify-center font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {game.white.username} vs {game.black.username}
                          </p>
                          <p className="text-xs text-gray-500">
                            {voteCounts[game.id] || 0} votes
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No votes yet. Be the first to vote!
                  </p>
                )}
              </CardContent>
            </Card>

            {/* How It Works */}
            <Card>
              <CardHeader>
                <CardTitle>How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-medium">1</div>
                    <p>Browse live chess games from top players</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-medium">2</div>
                    <p>Vote for the game you want to watch</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-medium">3</div>
                    <p>The most voted game gets broadcasted live</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
