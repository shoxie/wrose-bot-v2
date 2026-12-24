import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { open } from "lowdb";
import moment from "moment";
import type { BotClient } from "../client.js";

const DATE_FORMAT = "DD/MM/YYYY";

export interface ChatCount {
  name: string;
  userid: string;
  guildID: string;
  count: number;
  date: string;
}

interface Data {
  records: unknown[];
  users: ChatCount[];
  ignoredChannels: string[];
  ignoredUsers: { userid: string; guildID: string }[];
}

const dataFile = (name: string) =>
  fileURLToPath(new URL(`../../collector/${name}`, import.meta.url));

// lowdb 8 stores JSONL. The db.json written by older versions of the bot is
// imported the first time, and left untouched.
function initialData(): Data {
  const defaults: Data = {
    records: [],
    users: [],
    ignoredChannels: [],
    ignoredUsers: [],
  };
  const legacyFile = dataFile("db.json");
  if (!existsSync(legacyFile)) return defaults;
  return { ...defaults, ...JSON.parse(readFileSync(legacyFile, "utf8")) };
}

const db = open<Data>(dataFile("db.jsonl"), initialData());

export function count(
  username: string,
  userid: string,
  guildID: string,
  channelID: string
) {
  if (db.data.ignoredChannels.includes(channelID)) return;
  const date = moment().format(DATE_FORMAT);
  db.update(({ users }) => {
    const entry = users.find(
      (u) => u.userid === userid && u.guildID === guildID && u.date === date
    );
    if (entry) entry.count++;
    else users.push({ name: username, userid, guildID, count: 1, date });
  });
}

/** Pushes the chat chart to every connected dashboard. */
export function spam(client: BotClient) {
  setInterval(() => {
    const top = getTop10();
    client.io.emit("CHARTDATA", {
      labels: top.map((u) => u.name),
      dataset: top.map((u) => u.count),
    });
  }, 1500);
}

export function addIgnore(id: string) {
  db.update(({ ignoredChannels }) => {
    ignoredChannels.push(id);
  });
}

export function getTop10(guildID?: string) {
  return db.data.users
    .filter((u) => !guildID || u.guildID === guildID)
    .slice(0, 10)
    .toSorted((a, b) => a.count - b.count);
}

export function getOneUser(userid: string, guildID: string) {
  const time = (date: string) => moment(date, DATE_FORMAT).valueOf();
  return db.data.users
    .filter((u) => u.userid === userid && u.guildID === guildID)
    .slice(0, 10)
    .toSorted((a, b) => time(a.date) - time(b.date));
}

export function updateUsername(userid: string, name: string) {
  db.update(({ users }) => {
    for (const user of users) if (user.userid === userid) user.name = name;
  });
}

export function isIgnoredUser(userid: string, guildID: string) {
  return db.data.ignoredUsers.some(
    (u) => u.userid === userid && u.guildID === guildID
  );
}

export function addIgnoredUsers(userid: string, guildID: string) {
  if (isIgnoredUser(userid, guildID)) return;
  db.update(({ ignoredUsers }) => {
    ignoredUsers.push({ userid, guildID });
  });
}
