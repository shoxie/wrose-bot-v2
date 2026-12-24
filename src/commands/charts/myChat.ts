import type { Command } from "../../client.js";
import { getOneUser } from "../../collector/index.js";
import { drawLineChart, type Dataset } from "../../functions/chart.js";
import { randomColor } from "../../functions/random.js";

export default {
  run: async (_client, message) => {
    const mentioned = message.mentions.members;
    if (!mentioned?.size) {
      const data = getOneUser(message.author.id, message.guildId);
      const url = await drawLineChart(
        "Chat",
        data.map((e) => e.date),
        [
          {
            label: "LineChart",
            data: data.map((e) => e.count),
            borderColor: randomColor(),
            fill: false,
          },
        ]
      );
      return message.channel.send(url);
    }

    const legends = new Set<string>();
    const datasets: Dataset[] = mentioned.map((member) => {
      const chatData = getOneUser(member.id, message.guildId);
      chatData.forEach((e) => legends.add(e.date));
      return {
        label: chatData.at(-1)?.name ?? member.user.username,
        steppedLine: true,
        data: chatData.map((e) => e.count),
        borderColor: randomColor(),
        fill: false,
      };
    });
    return message.channel.send(
      await drawLineChart("Chat", [...legends], datasets)
    );
  },
  help: {
    name: "myChat",
    usage: "myChat",
    enabled: true,
    category: "charts",
  },
} satisfies Command;
