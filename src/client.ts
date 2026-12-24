import { Client, Collection, GatewayIntentBits, type Message } from "discord.js";
import { Player } from "discord-player";
import type { Server } from "socket.io";
import * as db from "./model/index.js";

export interface CommandHelp {
  name: string;
  usage: string;
  enabled: boolean;
  category: string;
  info?: string;
}

export interface Command {
  run: (
    client: BotClient,
    message: Message<true>,
    args: string[]
  ) => unknown;
  help: CommandHelp;
  /** Permission the member needs in the channel to use the command */
  permission?: bigint;
}

export interface BotConfig {
  prefix: string;
}

export class BotClient extends Client<true> {
  readonly commands = new Collection<string, Command>();
  readonly categories = new Set<string>();
  readonly db = db;
  readonly player: Player;

  constructor(
    readonly config: BotConfig,
    readonly io: Server
  ) {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent,
      ],
      // Same as the old "disableEveryone" option
      allowedMentions: { parse: ["users", "roles"] },
    });
    // discord-player loads the CommonJS types of discord.js and TypeScript sees
    // them as different classes, although it is the same module at runtime
    this.player = new Player(
      this as unknown as ConstructorParameters<typeof Player>[0]
    );
  }
}
