export interface Player {
  id: string;
  username: string;
  rating: number;
  title?: string;
  country: string;
  avatar?: string;
  isLive?: boolean;
}

export interface ChessGame {
  id: string;
  white: Player;
  black: Player;
  status: 'live' | 'finished' | 'waiting';
  timeControl: string;
  currentFen?: string;
  lastMove?: string;
  moveCount: number;
  result?: string;
  tournament?: string;
  url: string;
  startTime: Date;
  votes?: number;
}

export interface Tournament {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  type: 'titled-tuesday' | 'tournament' | 'match' | 'other';
  status: 'upcoming' | 'live' | 'finished';
  games: ChessGame[];
  viewerCount?: number;
  isAutomatic?: boolean;
}

export interface Vote {
  id: string;
  gameId: string;
  userId?: string;
  ipAddress: string;
  timestamp: Date;
}

export interface BroadcastSettings {
  id: string;
  youtubeStreamKey: string;
  isLive: boolean;
  currentGameId?: string;
  maxVotingDuration: number; // in minutes
  autoSwitchEnabled: boolean;
  minimumVotesToSwitch: number;
}