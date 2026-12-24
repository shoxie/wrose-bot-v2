import mongoose from "mongoose";

const schema = new mongoose.Schema({
  songName: {
    type: String,
    required: true,
  },
  count: {
    type: Number,
    default: 1,
  },
  // Kept as Number so it still matches the documents already in the database
  guildID: {
    type: Number,
    required: true,
  },
});

const song = mongoose.model("song", schema);

export function check_exists(songName: string, guildID: string) {
  return song.findOne({ songName, guildID: Number(guildID) }).exec();
}

export async function insert(songName: string, guildID: string) {
  await song.updateOne(
    { songName, guildID: Number(guildID) },
    { $inc: { count: 1 } },
    { upsert: true }
  );
}
