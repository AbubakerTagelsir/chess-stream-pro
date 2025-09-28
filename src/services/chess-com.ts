import axios from 'axios';
import { Player, ChessGame } from '@/types/chess';

const CHESS_COM_API_BASE = 'https://api.chess.com/pub';

export class ChessComService {
  private static instance: ChessComService;
  
  public static getInstance(): ChessComService {
    if (!ChessComService.instance) {
      ChessComService.instance = new ChessComService();
    }
    return ChessComService.instance;
  }

  async getPlayerProfile(username: string): Promise<Player | null> {
    try {
      const response = await axios.get(`${CHESS_COM_API_BASE}/player/${username}`);
      const statsResponse = await axios.get(`${CHESS_COM_API_BASE}/player/${username}/stats`);
      
      return {
        id: response.data.player_id?.toString() || username,
        username: response.data.username,
        rating: statsResponse.data.chess_blitz?.last?.rating || 1500,
        title: response.data.title,
        country: response.data.country?.split('/').pop(),
        avatar: response.data.avatar,
        isLive: false
      };
    } catch (error) {
      console.error('Error fetching player profile:', error);
      return null;
    }
  }

  async getPlayerCurrentGames(username: string): Promise<ChessGame[]> {
    try {
      const response = await axios.get(`${CHESS_COM_API_BASE}/player/${username}/games/to-move`);
      const games = [];
      
      for (const gameData of response.data.games) {
        const game = await this.parseGameData(gameData);
        if (game) {
          games.push(game);
        }
      }
      
      return games;
    } catch (error) {
      console.error('Error fetching current games:', error);
      return [];
    }
  }

  async getTournamentGames(tournamentUrl: string): Promise<ChessGame[]> {
    try {
      // This would need to be implemented based on Chess.com's tournament API
      // For now, returning empty array as Chess.com doesn't provide direct tournament game access
      console.log('Tournament games fetching not yet implemented for:', tournamentUrl);
      return [];
    } catch (error) {
      console.error('Error fetching tournament games:', error);
      return [];
    }
  }

  async getTitledTuesdayGames(): Promise<ChessGame[]> {
    try {
      // Chess.com doesn't provide a direct API for live tournament games
      // This would need to be implemented using web scraping or alternative methods
      // For now, returning sample data
      return this.getSampleLiveGames();
    } catch (error) {
      console.error('Error fetching Titled Tuesday games:', error);
      return [];
    }
  }

  private async parseGameData(gameData: any): Promise<ChessGame | null> {
    try {
      // Check if game data has the required structure
      if (!gameData || !gameData.white || !gameData.black || !gameData.white.username || !gameData.black.username) {
        console.log('Skipping game with incomplete data:', gameData);
        return null;
      }

      const whitePlayer = await this.getPlayerProfile(gameData.white.username);
      const blackPlayer = await this.getPlayerProfile(gameData.black.username);
      
      if (!whitePlayer || !blackPlayer) return null;
      
      return {
        id: gameData.uuid,
        white: whitePlayer,
        black: blackPlayer,
        status: gameData.status === 'live' ? 'live' : 'finished',
        timeControl: gameData.time_control || 'Unknown',
        currentFen: gameData.fen,
        lastMove: gameData.last_move,
        moveCount: gameData.move_by || 0,
        result: gameData.result,
        url: gameData.url,
        startTime: new Date(gameData.start_time * 1000),
        votes: 0
      };
    } catch (error) {
      console.error('Error parsing game data:', error);
      return null;
    }
  }

  // Sample data for development
  private getSampleLiveGames(): ChessGame[] {
    return [
      {
        id: 'sample-1',
        white: {
          id: '1',
          username: 'magnuscarlsen',
          rating: 2830,
          title: 'GM',
          country: 'NO',
          isLive: true
        },
        black: {
          id: '2',
          username: 'hikaru',
          rating: 2800,
          title: 'GM',
          country: 'US',
          isLive: true
        },
        status: 'live',
        timeControl: '3+0',
        moveCount: 25,
        url: 'https://chess.com/game/sample-1',
        startTime: new Date(),
        votes: 0
      },
      {
        id: 'sample-2',
        white: {
          id: '3',
          username: 'gothamchess',
          rating: 2400,
          title: 'IM',
          country: 'US',
          isLive: true
        },
        black: {
          id: '4',
          username: 'chessbrah',
          rating: 2350,
          title: 'IM',
          country: 'CA',
          isLive: true
        },
        status: 'live',
        timeControl: '3+0',
        moveCount: 15,
        url: 'https://chess.com/game/sample-2',
        startTime: new Date(),
        votes: 0
      }
    ];
  }
}