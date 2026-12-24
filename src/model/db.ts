import { fileURLToPath } from "node:url";
import { open } from "lowdb";

export interface SpotifySong {
  song_name: string;
  artist: string | null;
  guildID: string;
  count: number;
}

export interface RequestedSong {
  songName: string;
  guildID: string;
  count: number;
}

interface Data {
  spotify: SpotifySong[];
  requestedSongs: RequestedSong[];
}

// "../../collector" resolves to the project root from both src/ and dist/
const file = fileURLToPath(
  new URL("../../collector/songs.jsonl", import.meta.url)
);

export const db = open<Data>(file, { spotify: [], requestedSongs: [] });
