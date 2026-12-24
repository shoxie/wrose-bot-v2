import type { GuildTextBasedChannel } from "discord.js";
import type { GuildQueue, Track } from "discord-player";
import type { BotClient } from "../client.js";

export interface QueueMetadata {
  /** Channel where the bot announces what is playing */
  channel: GuildTextBasedChannel;
  /** The first song is announced by the play command itself */
  started: boolean;
}

const songData = (track: Track) => ({
  name: track.title,
  duration: track.duration,
  url: track.url,
  thumbnail: track.thumbnail,
  requestedBy: track.requestedBy?.tag,
});

/** Player state in the format the dashboard expects. */
export function getMusicData(client: BotClient, guildID: string) {
  const queue = client.player.nodes.get(guildID);
  const current = queue?.currentTrack;
  if (!queue || !current) {
    const none = "Not Playing";
    return {
      playing: none,
      player: {
        currentSong: none,
        duration: none,
        url: none,
        thumbnail: none,
        requestedBy: none,
      },
      songs: none,
    };
  }
  const { name, ...player } = songData(current);
  return {
    playing: `Currently playing at ${queue.channel?.name}`,
    player: { currentSong: name, ...player },
    songs: [current, ...queue.tracks.toArray()].map(songData),
  };
}

export function registerPlayerEvents(client: BotClient) {
  const { events } = client.player;
  const announce = (queue: GuildQueue<QueueMetadata>, text: string) =>
    queue.metadata.channel.send(text).catch(console.error);

  events.on("playerStart", (queue: GuildQueue<QueueMetadata>, track) => {
    client.io.emit("SERVERMUSICDATA", getMusicData(client, queue.guild.id));
    if (queue.metadata.started) announce(queue, `Now playing ${track.title}...`);
    queue.metadata.started = true;
  });
  events.on("emptyQueue", (queue: GuildQueue<QueueMetadata>) => {
    announce(queue, "There is no more music in the queue!");
  });
  events.on("emptyChannel", (queue: GuildQueue<QueueMetadata>) => {
    announce(
      queue,
      "Stop playing, there is no more member in the voice channel..."
    );
  });
  events.on("playerError", (queue: GuildQueue<QueueMetadata>, error, track) => {
    console.error(`Could not play ${track.url}:`, error);
    announce(queue, `Could not play ${track.title}`);
  });
  events.on("error", (_queue, error) => console.error("Player error:", error));
  client.player.extractors.on("error", (_context, extractor, error) =>
    console.error(`Extractor ${extractor.identifier} failed:`, error.message)
  );
  client.player.on("error", (error) => console.error("Player error:", error));
}
