import type { Command } from "../../client.js";
import * as collector from "../../collector/index.js";

export default {
  run: async (client, message, args) => {
    const channel = args[0]
      ? await client.channels.fetch(args[0]).catch(() => null)
      : null;
    if (!channel || channel.isDMBased())
      return message.channel.send("id was wrong or it was not supplied");
    collector.addIgnore(channel.id);
    return message.channel.send(
      `All messages after this point in ${channel.name} will not be counted`
    );
  },
  help: {
    name: "ignoreCount",
    usage: "ignoreCount [textchannel id]",
    enabled: true,
    category: "moderation",
  },
} satisfies Command;
