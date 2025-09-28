# Chess Stream Pro

A comprehensive chess broadcasting management application that integrates with Chess.com API and YouTube Live API for automated tournament streaming with community voting features.

## Features

### ✨ Core Features
- **Chess.com API Integration**: Fetch live games, player stats, and tournament data
- **YouTube Live API Integration**: Automated broadcast streaming setup and management
- **Live Voting System**: Viewers can vote for which games they want to watch
- **Admin Dashboard**: Complete broadcast management and analytics
- **Real-time Updates**: Live game data with automatic refreshing
- **Tournament Scheduler**: Automated broadcasts for events like Titled Tuesday

### 🎯 Key Capabilities
- Browse live chess games from top players
- Community-driven game selection through voting
- Automated broadcast switching based on voting results
- Real-time chess game data display with player information
- Admin controls for managing broadcasts and viewing statistics
- Responsive design for desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 15 with React 18
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **UI Components**: Custom components with Lucide React icons
- **APIs**: Chess.com Public API, YouTube Live API
- **TypeScript**: Full type safety
- **Real-time**: Polling-based updates (Socket.io ready)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- YouTube API credentials (for live streaming)
- Chess.com API access (uses public endpoints)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chess-stream-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your API credentials:
   ```env
   YOUTUBE_API_KEY=your_youtube_api_key_here
   YOUTUBE_CLIENT_ID=your_youtube_client_id_here
   YOUTUBE_CLIENT_SECRET=your_youtube_client_secret_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

## Usage

### For Viewers

1. **Browse Live Games**: View all currently live chess games
2. **Vote for Games**: Click "Vote to Watch" on any game card
3. **Track Popular Games**: See the most voted games in the sidebar
4. **Real-time Updates**: Game data refreshes automatically every 30 seconds

### For Administrators

1. **Access Admin Dashboard**: Navigate to `/admin`
2. **Start/Stop Broadcasts**: Control live streaming status
3. **Switch Games**: Manually switch to any live game
4. **Monitor Statistics**: View viewer counts, votes, and broadcast history
5. **Configure Settings**: Adjust auto-switching and voting parameters

## API Endpoints

### Games API
- `GET /api/games` - Fetch all live games
- `POST /api/games` - Fetch games for specific player

### Voting API  
- `GET /api/votes` - Get current vote counts
- `POST /api/votes` - Cast a vote for a game

### Broadcast API
- `GET /api/broadcast` - Get broadcast settings
- `POST /api/broadcast` - Control broadcast (start/stop/switch)

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── admin/             # Admin dashboard
│   └── page.tsx           # Main homepage
├── components/            # React components
│   ├── admin/            # Admin-specific components
│   ├── chess/            # Chess-related components
│   └── ui/               # Reusable UI components
├── lib/                  # Utility functions
├── services/             # API service classes
├── store/                # Zustand state management
└── types/                # TypeScript type definitions
```

## Configuration

### Auto-switching Settings
- **Minimum Votes**: Default 10 votes to trigger auto-switch
- **Voting Duration**: Default 5 minutes voting window
- **Auto-switch**: Enabled by default

### Polling Intervals
- **Main App**: 30 seconds
- **Admin Dashboard**: 10 seconds for real-time monitoring

## Development

### Adding New Features

1. **New API Endpoints**: Add to `src/app/api/`
2. **New Components**: Add to appropriate `src/components/` subdirectory
3. **State Management**: Extend `src/store/chess.ts`
4. **Types**: Add to `src/types/chess.ts`

### Testing

```bash
# Run linting
npm run lint

# Build check
npm run build
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
