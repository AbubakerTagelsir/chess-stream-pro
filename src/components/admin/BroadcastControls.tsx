'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Square, Settings, Eye, Users } from 'lucide-react';
import { useChessStore } from '@/store/chess';

interface BroadcastControlsProps {
  onStartBroadcast: () => void;
  onStopBroadcast: () => void;
  onSwitchGame: (gameId: string) => void;
  isLive: boolean;
  currentGameId?: string | null;
  viewerCount?: number;
  youtubeAuthStatus?: {isAuthenticated: boolean; message: string} | null;
}

export function BroadcastControls({
  onStartBroadcast,
  onStopBroadcast,
  onSwitchGame,
  isLive,
  currentGameId,
  viewerCount = 0,
  youtubeAuthStatus
}: BroadcastControlsProps) {
  const { games, getTopVotedGames } = useChessStore();


  const topGames = getTopVotedGames().slice(0, 3);
  const currentGame = games.find(game => game.id === currentGameId);

  return (
    <div className="space-y-4">
      {/* Main Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Broadcast Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* YouTube Authentication Status */}
            {youtubeAuthStatus && (
              <div className={`p-3 rounded-lg border ${youtubeAuthStatus.isAuthenticated ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
                <div className="flex items-center gap-2 text-sm">
                  <span className={youtubeAuthStatus.isAuthenticated ? 'text-green-600' : 'text-yellow-600'}>
                    {youtubeAuthStatus.isAuthenticated ? '✅' : '⚠️'}
                  </span>
                  <span className={youtubeAuthStatus.isAuthenticated ? 'text-green-800' : 'text-yellow-800'}>
                    {youtubeAuthStatus.message}
                  </span>
                </div>
              </div>
            )}

            {/* Status */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-red-500' : 'bg-gray-400'}`} />
                <span className="font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
                {isLive && viewerCount > 0 && (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    {viewerCount} viewers
                  </div>
                )}
              </div>
              {isLive ? (
                <Button onClick={onStopBroadcast} variant="destructive" className="flex items-center gap-2">
                  <Square className="w-4 h-4" />
                  Stop Broadcast
                </Button>
              ) : (
                <Button 
                  onClick={onStartBroadcast} 
                  className="flex items-center gap-2"
                  disabled={!youtubeAuthStatus?.isAuthenticated}
                >
                  <Play className="w-4 h-4" />
                  Start Broadcast
                </Button>
              )}
            </div>

            {/* Current Game */}
            {isLive && currentGame && (
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Currently Broadcasting</span>
                </div>
                <div className="text-sm">
                  {currentGame.white.username} vs {currentGame.black.username}
                  <span className="ml-2 text-gray-500">
                    ({currentGame.timeControl})
                  </span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Top Voted Games */}
      {topGames.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Voted Games</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topGames.map((game, index) => (
                <div key={game.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-sm font-medium">
                        {game.white.username} vs {game.black.username}
                      </div>
                      <div className="text-xs text-gray-500">
                        {game.votes || 0} votes • {game.timeControl}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={currentGameId === game.id ? "secondary" : "outline"}
                    onClick={() => onSwitchGame(game.id)}
                    disabled={!isLive || currentGameId === game.id}
                  >
                    {currentGameId === game.id ? 'Current' : 'Switch'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Broadcast Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Auto-switch enabled:</span>
              <span className="font-medium text-green-600">Yes</span>
            </div>
            <div className="flex justify-between">
              <span>Min votes to switch:</span>
              <span className="font-medium">10 votes</span>
            </div>
            <div className="flex justify-between">
              <span>Voting duration:</span>
              <span className="font-medium">5 minutes</span>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-2">
              Configure Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}