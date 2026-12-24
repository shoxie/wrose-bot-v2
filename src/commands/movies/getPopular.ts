import { EmbedBuilder } from "discord.js";
import type { Command } from "../../client.js";
import { getPopular, getPopularWithGenre } from "../../functions/tmdb.js";

export default {
  run: async (_client, message, args) => {
    const genreFlag = args.indexOf("--genre");
    if (args.length > 0 && genreFlag === -1) return;

    const list =
      genreFlag === -1
        ? await getPopular()
        : await getPopularWithGenre(args[genreFlag + 1] ?? "");
    if (!list) return message.channel.send("The genre was not found");

    const embed = new EmbedBuilder()
      .setTitle("Popular movies on TMDB")
      .addFields(
        list
          .slice(0, 25)
          .map((m) => ({ name: String(m.id), value: m.title, inline: true }))
      );
    return message.channel.send({ embeds: [embed] });
  },
  help: {
    name: "getPopular",
    usage: "getPopular [--genre name]",
    enabled: true,
    category: "movies",
    info: "Get list of popular movies from TMDB",
  },
} satisfies Command;
