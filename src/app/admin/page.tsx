'use client';

import React, { useState, useEffect } from 'react';
import { BroadcastControls } from '@/components/admin/BroadcastControls';
import { DashboardStats } from '@/components/admin/DashboardStats';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useChessStore } from '@/store/chess';
import { Settings, Shield } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminPage() {
  const { games, setGames, getLiveGames, setLoading, isLoading } = useChessStore();
  const [broadcastSettings, setBroadcastSettings] = useState<{isLive: boolean; currentGameId: string | null} | null>(null);
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [youtubeAuthStatus, setYoutubeAuthStatus] = useState<{isAuthenticated: boolean; message: string} | null>(null);

  useEffect(() => {
    fetchData();
    
    // Check for auth success/error in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const authStatus = urlParams.get('auth');
    const authError = urlParams.get('error');
    const channelName = urlParams.get('channel');
    
    if (authStatus === 'success') {
      toast.success(`YouTube authentication successful! ${channelName ? `Connected to: ${channelName}` : ''}`);
      // Clean up URL
      window.history.replaceState({}, document.title, '/admin');
    } else if (authError) {
      const errorMessages: Record<string, string> = {
        'auth_cancelled': 'YouTube authentication was cancelled',
        'no_auth_code': 'No authorization code received',
        'auth_failed': 'YouTube authentication failed'
      };
      toast.error(errorMessages[authError] || 'Authentication error occurred');
      // Clean up URL
      window.history.replaceState({}, document.title, '/admin');
    }
    
    // Refresh data every 10 seconds for admin view
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    await Promise.all([
      fetchGames(),
      fetchBroadcastSettings(),
      fetchVotes(),
      fetchYouTubeAuthStatus()
    ]);
  };

  const fetchYouTubeAuthStatus = async () => {
    try {
      const response = await fetch('/api/youtube-status');
      const data = await response.json();
      
      if (data.success) {
        setYoutubeAuthStatus({
          isAuthenticated: data.isAuthenticated,
          message: data.message
        });
      }
    } catch (error) {
      console.error('Error fetching YouTube auth status:', error);
      setYoutubeAuthStatus({
        isAuthenticated: false,
        message: 'Failed to check YouTube authentication status'
      });
    }
  };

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

  const fetchBroadcastSettings = async () => {
    try {
      const response = await fetch('/api/broadcast');
      const data = await response.json();
      
      if (data.success) {
        setBroadcastSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching broadcast settings:', error);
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

  const handleStartBroadcast = async () => {
    try {
      const response = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setBroadcastSettings(data.settings);
        toast.success(data.message || 'Broadcast started successfully!');
        if (data.broadcast) {
          console.log('YouTube broadcast created:', data.broadcast);
        }
      } else {
        if (data.needsAuth) {
          toast.error('Please connect your YouTube account first!', {
            duration: 5000,
            icon: '🔗'
          });
        } else {
          toast.error(data.error || 'Failed to start broadcast');
        }
      }
    } catch (error) {
      console.error('Error starting broadcast:', error);
      toast.error('Network error: Failed to start broadcast');
    }
  };

  const handleStopBroadcast = async () => {
    try {
      const response = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'stop' })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setBroadcastSettings(data.settings);
        toast.success('Broadcast stopped successfully!');
      } else {
        toast.error('Failed to stop broadcast');
      }
    } catch (error) {
      console.error('Error stopping broadcast:', error);
      toast.error('Failed to stop broadcast');
    }
  };

  const handleSwitchGame = async (gameId: string) => {
    try {
      const response = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'switch', gameId })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setBroadcastSettings(data.settings);
        toast.success('Switched to new game!');
      } else {
        toast.error('Failed to switch game');
      }
    } catch (error) {
      console.error('Error switching game:', error);
      toast.error('Failed to switch game');
    }
  };

  const liveGames = getLiveGames();
  const totalVotes = Object.values(voteCounts).reduce((sum: number, count: number) => sum + count, 0);
  const viewerCount = Math.floor(Math.random() * 1000) + 50; // Mock viewer count

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Manage live broadcasts and monitor viewer engagement</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={youtubeAuthStatus?.isAuthenticated ? "secondary" : "outline"}
                className="flex items-center gap-2"
                onClick={() => window.open('/api/auth/youtube', '_self')}
              >
                {youtubeAuthStatus?.isAuthenticated ? (
                  <>✅ YouTube Connected</>
                ) : (
                  <>📹 Connect YouTube</>
                )}
              </Button>
              <Button variant="outline" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Dashboard */}
        <DashboardStats
          totalGames={games.length}
          liveGames={liveGames.length}
          totalVotes={totalVotes}
          viewerCount={viewerCount}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Games Management */}
            <Card>
              <CardHeader>
                <CardTitle>Live Games Management</CardTitle>
              </CardHeader>
              <CardContent>
                {liveGames.length > 0 ? (
                  <div className="space-y-4">
                    {liveGames.map((game) => (
                      <div key={game.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-medium">
                              {game.white.username} vs {game.black.username}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {game.timeControl} • Move {game.moveCount}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {voteCounts[game.id] || 0} votes
                            </span>
                            {broadcastSettings?.currentGameId === game.id ? (
                              <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded">
                                LIVE
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleSwitchGame(game.id)}
                                disabled={!broadcastSettings?.isLive}
                              >
                                Switch To
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {/* Player details */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-white border border-gray-400 rounded-sm" />
                            <span>
                              {game.white.title && `${game.white.title} `}
                              {game.white.username} ({game.white.rating})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-black rounded-sm" />
                            <span>
                              {game.black.title && `${game.black.title} `}
                              {game.black.username} ({game.black.rating})
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {isLoading ? 'Loading games...' : 'No live games available'}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Broadcast History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Broadcasts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Magnus vs Hikaru - Titled Tuesday</p>
                      <p className="text-xs text-gray-500">2 hours ago • 1,247 viewers</p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Gotham vs Chessbrah - Blitz Battle</p>
                      <p className="text-xs text-gray-500">5 hours ago • 892 viewers</p>
                    </div>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Broadcast Controls */}
          <div>
            <BroadcastControls
              onStartBroadcast={handleStartBroadcast}
              onStopBroadcast={handleStopBroadcast}
              onSwitchGame={handleSwitchGame}
              isLive={broadcastSettings?.isLive || false}
              currentGameId={broadcastSettings?.currentGameId}
              viewerCount={viewerCount}
              youtubeAuthStatus={youtubeAuthStatus}
            />
          </div>
        </div>
      </main>
    </div>
  );
}