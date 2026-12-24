import os from "node:os";
import { ChannelType } from "discord.js";
import moment from "moment";
import "moment-duration-format";
import type { BotClient } from "../client.js";
import * as collector from "../collector/index.js";
import { getMusicData } from "../functions/music.js";

const GB = 1024 ** 3;

export default (client: BotClient) => {
  const clientData = {
    username: client.user.username,
    id: client.user.id,
    discriminator: client.user.discriminator,
    avatar: client.user.avatarURL(),
    systemInfo: {
      osType: os.type(),
      osArch: os.arch(),
      freeRam: os.freemem() / GB,
      usedRam: (os.totalmem() - os.freemem()) / GB,
      totalRam: os.totalmem() / GB,
      uptime: moment
        .duration(os.uptime() * 1000)
        .format("D [days], H [hrs], m [mins], s [secs]"),
    },
  };
  const serversData = client.guilds.cache.map(({ name, id }) => ({ name, id }));

  client.io.on("connection", (socket) => {
    // Requests come from the browser, so a bad id must not crash the bot
    const handle = <T>(event: string, handler: (data: T) => Promise<unknown>) =>
      socket.on(event, async (data: T) => {
        try {
          await handler(data);
        } catch (error) {
          console.error(`Socket event ${event} failed:`, error);
        }
      });

    socket.emit("INITDATA", clientData);
    socket.emit("SERVERS", serversData);

    handle("getServerSpotifyData", async (guildID: string) => {
      socket.emit(
        "SPOTIFYDATA",
        await client.db.spotify.getAllSpotifySongs(guildID)
      );
    });
    handle("getServerMusicData", async (guildID: string) => {
      socket.emit("SERVERMUSICDATA", getMusicData(client, guildID));
    });
    handle("getChannels", async (guildID: string) => {
      const guild = await client.guilds.fetch(guildID);
      socket.emit(
        "CHANNELS",
        guild.channels.cache
          .filter((c) => c.type === ChannelType.GuildText)
          .map(({ name, id }) => ({ name, id }))
      );
    });
    handle(
      "chatToDiscord",
      async (data: { channelid: string; message: string }) => {
        const channel = await client.channels.fetch(data.channelid);
        if (channel?.isSendable()) await channel.send(data.message);
      }
    );
  });
  collector.spam(client);
};
