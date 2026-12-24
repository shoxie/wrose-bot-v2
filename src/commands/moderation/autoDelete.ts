import type { Command } from "../../client.js";
import * as collector from "../../collector/index.js";

export default {
  run: async (client, message, args) => {
    if (!args[0]) return message.channel.send("no id was supplied");
    const user = await client.users.fetch(args[0]).catch(() => null);
    if (!user) return message.channel.send("wrong user id");
    collector.addIgnoredUsers(user.id, message.guildId);
  },
  help: {
    name: "autoDelete",
    usage: "autoDelete [userid]",
    enabled: true,
    category: "moderation",
    info: "Automatically remove any message sent from [userid]",
  },
} satisfies Command;
