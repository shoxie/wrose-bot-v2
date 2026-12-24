import type { Presence } from "discord.js";
import type { BotClient } from "../client.js";

export default async (
  client: BotClient,
  _oldPresence: Presence | null,
  newPresence: Presence
) => {
  const guildID = newPresence.guild?.id;
  if (!guildID) return;
  for (const activity of newPresence.activities) {
    if (activity.name !== "Spotify" || !activity.details) continue;
    await client.db.spotify.insert(activity.details, activity.state, guildID);
    client.io.emit(
      "SPOTIFYDATA",
      await client.db.spotify.getAllSpotifySongs(guildID)
    );
  }
};
