import mongoose from "mongoose";

const schema = new mongoose.Schema({
  artistName: {
    type: String,
    required: true,
  },
  count: {
    type: Number,
    default: 1,
  },
});

export const artist = mongoose.model("artist", schema);
