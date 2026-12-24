import type { Message } from "discord.js";
import type { BotClient } from "../client.js";
import * as collector from "../collector/index.js";

export default async (client: BotClient, message: Message) => {
  // Ignore all bots and direct messages
  if (message.author.bot || !message.inGuild()) return;

  if (collector.isIgnoredUser(message.author.id, message.guildId)) {
    message.delete().catch(console.error);
  }

  // collector.count(
  //   message.author.username,
  //   message.author.id,
  //   message.guildId,
  //   message.channelId
  // );

  // Ignore messages not starting with the prefix (in config.json)
  if (!message.content.startsWith(client.config.prefix)) return;

  // Our standard argument/command name definition.
  const args = message.content
    .slice(client.config.prefix.length)
    .trim()
    .split(/ +/g);
  const command = args.shift()!.toLowerCase();

  // If that command doesn't exist, silently exit and do nothing
  const cmd = client.commands.get(command);
  if (!cmd) return;

  if (
    cmd.permission &&
    !message.member?.permissionsIn(message.channel).has(cmd.permission)
  ) {
    await message.channel.send("You don't have permission to use this command");
    return;
  }

  await cmd.run(client, message, args);
};
