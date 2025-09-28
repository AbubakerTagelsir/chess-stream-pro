'use client';

import React from 'react';
import { ChessGame } from '@/types/chess';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Vote, Eye, Clock, User } from 'lucide-react';


interface GameCardProps {
  game: ChessGame;
  onVote: (gameId: string) => void;
  isCurrentBroadcast?: boolean;
  voteCount?: number;
}

export function GameCard({ game, onVote, isCurrentBroadcast = false, voteCount = 0 }: GameCardProps) {
  const handleVote = () => {
    onVote(game.id);
  };

  const getPlayerTitle = (player: { title?: string }) => {
    return player.title ? `${player.title} ` : '';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'text-green-500';
      case 'finished':
        return 'text-gray-500';
      default:
        return 'text-yellow-500';
    }
  };

  return (
    <Card className={`transition-all duration-200 hover:shadow-lg ${isCurrentBroadcast ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {getPlayerTitle(game.white)}{game.white.username} vs {getPlayerTitle(game.black)}{game.black.username}
          </CardTitle>
          <div className={`flex items-center gap-1 text-sm font-medium ${getStatusColor(game.status)}`}>
            <div className={`w-2 h-2 rounded-full ${game.status === 'live' ? 'bg-green-500' : 'bg-gray-500'}`} />
            {game.status.toUpperCase()}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          {/* Player Info */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-white border border-gray-400 rounded-sm" />
              <span className="text-sm">
                {game.white.username} ({game.white.rating})
                {game.white.country && (
                  <span className="ml-1 text-xs text-gray-500">{game.white.country}</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">
                ({game.black.rating}) {game.black.username}
                {game.black.country && (
                  <span className="ml-1 text-xs text-gray-500">{game.black.country}</span>
                )}
              </span>
              <div className="w-3 h-3 bg-black rounded-sm" />
            </div>
          </div>

          {/* Game Info */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {game.timeControl}
              </div>
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                Move {game.moveCount}
              </div>
            </div>
            {game.tournament && (
              <div className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                {game.tournament}
              </div>
            )}
          </div>

          {/* Vote Section */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-2">
              <Vote className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">{voteCount} votes</span>
            </div>
            <Button
              onClick={handleVote}
              variant={isCurrentBroadcast ? "secondary" : "default"}
              size="sm"
              disabled={isCurrentBroadcast}
            >
              {isCurrentBroadcast ? 'Broadcasting' : 'Vote to Watch'}
            </Button>
          </div>

          {isCurrentBroadcast && (
            <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-100 px-3 py-2 rounded-md">
              <Eye className="w-4 h-4" />
              Currently broadcasting this game
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}