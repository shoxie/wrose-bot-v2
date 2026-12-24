import { PermissionFlagsBits } from "discord.js";
import type { Command } from "../../client.js";

export default {
  permission: PermissionFlagsBits.ManageMessages,
  run: async (_client, message, args) => {
    const amount = Number(args.find((x) => /^\d+$/.test(x)));
    // Discord only fetches and bulk deletes up to 100 messages at a time
    if (!(amount >= 1 && amount <= 100)) return;

    const user = message.mentions.users.first();
    if (user) {
      const fetched = await message.channel.messages.fetch({ limit: 100 });
      const fromUser = fetched
        .filter((msg) => msg.author.id === user.id)
        .first(amount);
      await message.channel.bulkDelete(fromUser, true);
    } else {
      await message.channel.bulkDelete(amount, true);
    }
  },
  help: {
    name: "clear",
    usage: "clear [amount] [@user]",
    enabled: true,
    category: "moderation",
    info: "Clear a specific amount of message",
  },
} satisfies Command;
