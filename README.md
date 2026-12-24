# wrose-bot-v2

## Hello, this bot is still not clean

I build this for my own hobby to rewrite my previous bot. this bot also comes with a web dashboard which im still coding XD

[wrose-bot](https://github.com/shoxie/wrose-bot)

## What in this version

- Automatically count when a user play a song on Spotify

## Setup

Requirements: Node.js 22.12 or newer and `ffmpeg` in your PATH (for music).

YouTube songs are streamed with [yt-dlp](https://github.com/yt-dlp/yt-dlp), which needs Python 3.11 or newer. Install it, and run the same command again whenever YouTube changes something and songs stop playing:

```bash
python3 -m pip install -U "yt-dlp[default]"
```

Optional settings in `.env`: `YTDLP_PATH` if `yt-dlp` is not in your PATH, and `YTDLP_COOKIES` with the path of a cookies.txt file if YouTube asks to confirm that you are not a bot.

1. In the [Discord Developer Portal](https://discord.com/developers/applications), open your bot and turn on the three **Privileged Gateway Intents**: Presence, Server Members and Message Content. The bot cannot log in without them.
2. Copy `.env.example` to `.env` and fill it in.
3. Install and run:

```bash
npm install
npm run build
npm start
```

For development, `npm run dev` runs the TypeScript sources and restarts on changes.

The bot keeps its data in `collector/*.jsonl`, no database server is needed. Back up that folder to keep the chat and song counts.

The dashboard socket listens on port 3000.
