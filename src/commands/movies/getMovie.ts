import { EmbedBuilder } from "discord.js";
import type { Command } from "../../client.js";
import { getMovieById, searchMovie } from "../../functions/tmdb.js";

const names = (list: { name: string }[]) => list.map((x) => x.name).join(", ");

export default {
  run: async (_client, message, args) => {
    const id = await searchMovie(args.join(" "));
    if (!id) return message.channel.send("The movie was not found");

    const movie = await getMovieById(id);
    // Discord rejects empty field values and values over 1024 characters
    const field = (name: string, value: string) => ({
      name,
      value: value.slice(0, 1024) || "N/A",
    });
    const embed = new EmbedBuilder()
      .setTitle(movie.title)
      .setThumbnail(
        movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : null
      )
      .addFields(
        field("ID", String(movie.id)),
        field(
          "User Score",
          `${Math.round(movie.vote_average * 10)}% over ${movie.vote_count} ratings`
        ),
        field("Overview", movie.overview),
        field("Genres : ", names(movie.genres)),
        field("Production companies : ", names(movie.production_companies)),
        field("Release date", movie.release_date),
        field("Budget", `${movie.budget}$`),
        field("Revenue", `${movie.revenue}$`)
      );
    return message.channel.send({ embeds: [embed] });
  },
  help: {
    name: "getMovie",
    usage: "getMovie [name]",
    enabled: true,
    category: "movies",
    info: "Get a movie by name",
  },
} satisfies Command;
