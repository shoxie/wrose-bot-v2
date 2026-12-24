import { db } from "./db.js";

export function check_exists(songName: string, guildID: string) {
  return db.data.requestedSongs.find(
    (s) => s.songName === songName && s.guildID === guildID
  );
}

export function insert(songName: string, guildID: string) {
  db.update(({ requestedSongs }) => {
    const song = requestedSongs.find(
      (s) => s.songName === songName && s.guildID === guildID
    );
    if (song) song.count++;
    else requestedSongs.push({ songName, guildID, count: 1 });
  });
}
