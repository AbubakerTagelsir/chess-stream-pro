import { create } from 'zustand';
import { ChessGame, Tournament, BroadcastSettings, Vote } from '@/types/chess';

interface ChessStore {
  // State
  games: ChessGame[];
  tournaments: Tournament[];
  currentBroadcastGame: ChessGame | null;
  votes: Vote[];
  broadcastSettings: BroadcastSettings | null;
  isLoading: boolean;
  
  // Actions
  setGames: (games: ChessGame[]) => void;
  setTournaments: (tournaments: Tournament[]) => void;
  setCurrentBroadcastGame: (game: ChessGame | null) => void;
  addVote: (vote: Vote) => void;
  setBroadcastSettings: (settings: BroadcastSettings) => void;
  setLoading: (loading: boolean) => void;
  
  // Computed
  getTopVotedGames: () => ChessGame[];
  getLiveGames: () => ChessGame[];
}

export const useChessStore = create<ChessStore>((set, get) => ({
  // Initial state
  games: [],
  tournaments: [],
  currentBroadcastGame: null,
  votes: [],
  broadcastSettings: null,
  isLoading: false,
  
  // Actions
  setGames: (games) => set({ games }),
  setTournaments: (tournaments) => set({ tournaments }),
  setCurrentBroadcastGame: (game) => set({ currentBroadcastGame: game }),
  addVote: (vote) => set((state) => ({ votes: [...state.votes, vote] })),
  setBroadcastSettings: (settings) => set({ broadcastSettings: settings }),
  setLoading: (loading) => set({ isLoading: loading }),
  
  // Computed values
  getTopVotedGames: () => {
    const { games, votes } = get();
    const gameVotes = votes.reduce((acc, vote) => {
      acc[vote.gameId] = (acc[vote.gameId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return games
      .map(game => ({ ...game, votes: gameVotes[game.id] || 0 }))
      .sort((a, b) => (b.votes || 0) - (a.votes || 0));
  },
  
  getLiveGames: () => {
    return get().games.filter(game => game.status === 'live');
  }
}));