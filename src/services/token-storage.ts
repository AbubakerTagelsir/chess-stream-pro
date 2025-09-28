import fs from 'fs';
import path from 'path';

const TOKEN_FILE = path.join(process.cwd(), '.youtube-tokens.json');

export interface StoredTokens {
  access_token?: string | null;
  refresh_token?: string | null;
  scope?: string | null;
  token_type?: string | null;
  expiry_date?: number | null;
  channelName?: string;
  timestamp?: number;
}

export class TokenStorage {
  static async saveTokens(tokens: StoredTokens): Promise<void> {
    try {
      const tokenData = {
        ...tokens,
        timestamp: Date.now()
      };
      
      await fs.promises.writeFile(TOKEN_FILE, JSON.stringify(tokenData, null, 2));
      console.log('Tokens saved successfully');
    } catch (error) {
      console.error('Error saving tokens:', error);
    }
  }

  static async loadTokens(): Promise<StoredTokens | null> {
    try {
      if (!fs.existsSync(TOKEN_FILE)) {
        return null;
      }

      const data = await fs.promises.readFile(TOKEN_FILE, 'utf8');
      const tokens = JSON.parse(data);
      
      // Check if tokens are expired (basic check)
      if (tokens.expiry_date && Date.now() > tokens.expiry_date) {
        console.log('Stored tokens have expired');
        return null;
      }

      return tokens;
    } catch (error) {
      console.error('Error loading tokens:', error);
      return null;
    }
  }

  static async clearTokens(): Promise<void> {
    try {
      if (fs.existsSync(TOKEN_FILE)) {
        await fs.promises.unlink(TOKEN_FILE);
        console.log('Tokens cleared successfully');
      }
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  static async hasValidTokens(): Promise<boolean> {
    const tokens = await this.loadTokens();
    return tokens !== null && !!tokens.access_token;
  }
}