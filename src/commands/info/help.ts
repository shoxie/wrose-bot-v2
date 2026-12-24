import { EmbedBuilder } from "discord.js";
import type { Command } from "../../client.js";
import { sendPages } from "../../functions/pagination.js";

const PER_PAGE = 10;

export default {
  run: async (client, message, args) => {
    const avatar = client.user.displayAvatarURL({ size: 1024 });

    if (args.length === 0) {
      const embed = new EmbedBuilder()
        .setTitle("help 4 u m8")
        .setColor(0xffffff)
        .setThumbnail(avatar)
        .addFields(
          { name: "Prefix", value: client.config.prefix },
          { name: "Name", value: client.user.username },
          { name: "ID", value: client.user.id }
        );
      await message.channel.send({ embeds: [embed] });
      return;
    }
    if (args.length !== 1) return;

    const query = args[0]!.toLowerCase();
    const command = client.commands.get(query);
    if (command) {
      const { help } = command;
      const embed = new EmbedBuilder()
        .setTitle("Help for the command")
        .setThumbnail(avatar)
        .addFields(
          { name: "Command name", value: help.name },
          { name: "Command usage", value: help.usage },
          { name: "Active status", value: help.enabled ? "Yes" : "No" },
          { name: "Information", value: help.info ?? "Not configured" }
        );
      await message.channel.send({ embeds: [embed] });
    }
    if (client.categories.has(query)) {
      await message.channel.send(`Sending list of commands for ${query}`);
      const list = client.commands
        .map((c) => c.help)
        .filter((help) => help.category === query)
        .sort((a, b) => a.name.localeCompare(b.name));

      const pages: EmbedBuilder[] = [];
      for (let i = 0; i < list.length; i += PER_PAGE) {
        const items = list.slice(i, i + PER_PAGE);
        const column = (name: string, values: string[]) => ({
          name,
          value: values.join("\n"),
          inline: true,
        });
        pages.push(
          new EmbedBuilder()
            .setColor("#0390fc")
            .setThumbnail(avatar)
            .setFooter({ text: "Created by wrose" })
            .addFields(
              column("Name", items.map((h) => h.name)),
              column("Usage", items.map((h) => h.usage)),
              column("Status", items.map((h) => (h.enabled ? "✅" : "❌")))
            )
        );
      }
      if (pages.length > 0) await sendPages(message.channel, pages);
    }
  },
  help: {
    name: "help",
    usage: "help [commandname] || [categoryname]",
    enabled: true,
    category: "info",
  },
} satisfies Command;
