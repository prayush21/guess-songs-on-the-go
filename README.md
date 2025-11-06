# Spotify Web Player

A full-stack Spotify Web Player built with React and Node.js using the Spotify Web Playback SDK.

## Prerequisites

- **Spotify Premium Account** (required for Web Playback SDK)
- Node.js and npm installed
- Spotify Developer Account

## Setup Instructions

### 1. Get Spotify API Credentials

1. Go to [Spotify for Developers Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify credentials
3. Click "Create an App"
4. Fill in the app name and description
5. Accept the terms and click "Create"
6. Note your **Client ID** and **Client Secret**
7. Click "Edit Settings" and add `http://127.0.0.1:3000/auth/callback` to **Redirect URIs**
8. Click "Save"

### 2. Configure Environment Variables

Edit the `.env` file in the project root and add your credentials:

```
SPOTIFY_CLIENT_ID='your_actual_client_id_here'
SPOTIFY_CLIENT_SECRET='your_actual_client_secret_here'
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

```bash
npm run dev
```

This will start both the backend server (port 5000) and React frontend (port 3000).

### 5. Use the Application

1. Open your browser and go to `http://127.0.0.1:3000`
2. Click "Login with Spotify"
3. Authorize the application
4. Open any Spotify client (desktop, mobile, etc.)
5. Look for "Web Playback SDK" in the Spotify Connect devices
6. Transfer playback to the web player
7. Enjoy controlling Spotify from your browser!

## Available Scripts

- `npm start` - Starts the React development server
- `npm run server` - Starts the backend server
- `npm run dev` - Starts both client and server concurrently
- `npm run build` - Creates a production build

## Project Structure

```
spotify-web-player/
├── public/
│   └── index.html
├── server/
│   └── index.js          # Express backend with auth endpoints
├── src/
│   ├── App.js            # Main React component
│   ├── App.css           # Styles
│   ├── Login.jsx         # Login component
│   ├── WebPlayback.jsx   # Web player component
│   ├── setupProxy.js     # Proxy configuration
│   └── index.js          # React entry point
├── .env                  # Environment variables (add your credentials here)
├── .gitignore
└── package.json
```

## Features

- Spotify OAuth authentication
- Web Playback SDK integration
- Play/Pause controls
- Next/Previous track navigation
- Real-time track information display
- Album artwork display
- Spotify Connect integration

## Troubleshooting

- **"Instance not active" message**: Transfer playback to the Web Playback SDK device using Spotify Connect on any Spotify client
- **Authentication errors**: Double-check your Client ID and Client Secret in `.env`
- **Redirect URI mismatch**: Ensure `http://127.0.0.1:3000/auth/callback` is added in your Spotify app settings

## Next Steps

Consider adding:

- Refresh token implementation for session persistence
- Search functionality using Spotify Web API
- Playlist display and management
- Volume control
- Queue management

## Resources

- [Spotify Web Playback SDK Documentation](https://developer.spotify.com/documentation/web-playback-sdk)
- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
