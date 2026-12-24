import type { PartialUser, User } from "discord.js";
import type { BotClient } from "../client.js";
import { updateUsername } from "../collector/index.js";

export default (
  _client: BotClient,
  oldUser: User | PartialUser,
  newUser: User
) => {
  if (oldUser.username !== newUser.username) {
    updateUsername(newUser.id, newUser.username);
  }
};
