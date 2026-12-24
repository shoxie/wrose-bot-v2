import type { Command } from "../../client.js";
import { getTop10 } from "../../collector/index.js";
import { drawBarChart } from "../../functions/chart.js";
import { randomColor } from "../../functions/random.js";

export default {
  run: async (_client, message) => {
    const data = getTop10(message.guildId);
    const url = await drawBarChart(
      "Stepped line",
      data.map((e) => (e.name.length > 14 ? e.name.slice(0, 13) : e.name)),
      [
        {
          label: `${message.guild.name}'s top chat`,
          data: data.map((e) => e.count),
          borderColor: randomColor(),
          fill: false,
        },
      ]
    );
    await message.channel.send(url);
  },
  help: {
    name: "topChat",
    usage: "topChat",
    enabled: true,
    category: "charts",
  },
} satisfies Command;
