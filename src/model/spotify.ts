import { db } from "./db.js";

export function check_exists(song_name: string, guildID: string) {
  return db.data.spotify.find(
    (s) => s.song_name === song_name && s.guildID === guildID
  );
}

export function insert(
  song_name: string,
  artist: string | null,
  guildID: string
) {
  db.update(({ spotify }) => {
    const song = spotify.find(
      (s) => s.song_name === song_name && s.guildID === guildID
    );
    if (song) song.count++;
    else spotify.push({ song_name, artist, guildID, count: 1 });
  });
}

/** Most played songs first, of one server or of all of them. */
export function getAllSpotifySongs(guildID?: string) {
  return db.data.spotify
    .filter((s) => !guildID || s.guildID === guildID)
    .toSorted((a, b) => b.count - a.count);
}
