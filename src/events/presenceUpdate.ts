import type { Presence } from "discord.js";
import type { BotClient } from "../client.js";

export default (
  client: BotClient,
  _oldPresence: Presence | null,
  newPresence: Presence
) => {
  const guildID = newPresence.guild?.id;
  if (!guildID) return;
  for (const activity of newPresence.activities) {
    if (activity.name !== "Spotify" || !activity.details) continue;
    client.db.spotify.insert(activity.details, activity.state, guildID);
    client.io.emit(
      "SPOTIFYDATA",
      client.db.spotify.getAllSpotifySongs(guildID)
    );
  }
};
