import mongoose from "mongoose";

const songSchema = new mongoose.Schema({
  song_name: { type: String },
  artist: { type: String },
  // Kept as Number so it still matches the documents already in the database
  guildID: { type: Number },
  count: {
    type: Number,
    default: 1,
  },
});

const song = mongoose.model("spotifyCount", songSchema);

export function check_exists(song_name: string, guildID: string) {
  return song.findOne({ song_name, guildID: Number(guildID) }).exec();
}

export async function insert(
  song_name: string,
  artist: string | null,
  guildID: string
) {
  await song.updateOne(
    { song_name, guildID: Number(guildID) },
    { $inc: { count: 1 }, $setOnInsert: { artist } },
    { upsert: true }
  );
}

export function getAllSpotifySongs(guildID?: string) {
  return song
    .find(guildID ? { guildID: Number(guildID) } : {})
    .sort({ count: -1 })
    .exec();
}
