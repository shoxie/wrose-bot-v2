import { EmbedBuilder } from "discord.js";
import type { Command } from "../../client.js";
import { getGenres } from "../../functions/tmdb.js";

export default {
  run: async (_client, message) => {
    const genres = await getGenres();
    await message.channel.send("The number is the id of the genres");
    const embed = new EmbedBuilder()
      .setTitle("Available genres")
      .addFields(
        genres
          .slice(0, 25)
          .map((g) => ({ name: String(g.id), value: g.name, inline: true }))
      );
    await message.channel.send({ embeds: [embed] });
  },
  help: {
    name: "getGenres",
    usage: "getGenres",
    enabled: true,
    category: "movies",
    info: "Get list of genres from TMDB",
  },
} satisfies Command;
