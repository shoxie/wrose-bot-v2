import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  type EmbedBuilder,
  type GuildTextBasedChannel,
} from "discord.js";

const TIMEOUT = 30_000;

/** Sends embeds as pages with previous/next buttons, removed after 30s idle. */
export async function sendPages(
  channel: GuildTextBasedChannel,
  pages: EmbedBuilder[]
) {
  let page = 0;
  const render = () => ({
    content: `Page ${page + 1} of ${pages.length}`,
    embeds: [pages[page]!],
    components:
      pages.length > 1
        ? [
            new ActionRowBuilder<ButtonBuilder>().addComponents(
              new ButtonBuilder()
                .setCustomId("previous")
                .setEmoji("◀")
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(page === 0),
              new ButtonBuilder()
                .setCustomId("next")
                .setEmoji("▶")
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(page === pages.length - 1)
            ),
          ]
        : [],
  });

  const message = await channel.send(render());
  const collector = message.createMessageComponentCollector({
    componentType: ComponentType.Button,
    idle: TIMEOUT,
  });
  collector.on("collect", (interaction) => {
    const step = interaction.customId === "next" ? 1 : -1;
    page = Math.min(Math.max(page + step, 0), pages.length - 1);
    interaction.update(render()).catch(console.error);
  });
  collector.on("end", (_collected, reason) => {
    if (reason === "idle") message.delete().catch(console.error);
  });
}
