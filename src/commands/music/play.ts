import type { Command } from "../../client.js";
import type { QueueMetadata } from "../../functions/music.js";

export default {
  run: async (client, message, args) => {
    const voiceChannel = message.member?.voice.channel;
    if (!voiceChannel)
      return message.channel.send("You need to join a voice channel first");
    const query = args.join(" ");
    if (!query) return message.channel.send("no song name was supplied");

    const wasPlaying = client.player.nodes.get(message.guildId)?.isPlaying();
    const metadata: QueueMetadata = {
      channel: message.channel,
      started: false,
    };
    let track;
    try {
      ({ track } = await client.player.play(voiceChannel.id, query, {
        requestedBy: message.author.id,
        nodeOptions: { metadata },
      }));
    } catch (error) {
      console.error(`Could not play "${query}":`, error);
      return message.channel.send("Could not find or play that song");
    }
    // await client.db.requestedSong.insert(track.title, message.guildId);

    return message.channel.send(
      wasPlaying
        ? `${track.title} added to queue!`
        : `Currently playing ${track.title}! - Requested by ${message.author.tag}`
    );
  },
  help: {
    name: "play",
    usage: "play songName",
    enabled: true,
    category: "music",
  },
} satisfies Command;
