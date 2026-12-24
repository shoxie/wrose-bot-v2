import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { DefaultExtractors } from "@discord-player/extractor";
import { YoutubeExtractor } from "discord-player-youtubei";
import express from "express";
import mongoose from "mongoose";
import { Server } from "socket.io";
import { BotClient, type BotConfig, type Command } from "./client.js";
import { registerPlayerEvents } from "./functions/music.js";
import { createYtDlpStream, getYtDlpVersion } from "./functions/ytdlp.js";

const DASHBOARD_PORT = 3000;

// "../config" resolves to the project root from both src/ and dist/
const config: BotConfig = JSON.parse(
  await readFile(new URL("../config/config.json", import.meta.url), "utf8")
);

const http = createServer(express());
const client = new BotClient(config, new Server(http));

const isModule = (file: string) => /(?<!\.d)\.[jt]s$/.test(file);

async function loadEvents() {
  const directory = new URL("./events/", import.meta.url);
  for (const file of (await readdir(directory)).filter(isModule)) {
    const { default: handler } = await import(new URL(file, directory).href);
    const eventName = file.split(".")[0]!;
    // Handlers are async, so a failure has to be caught here or it would
    // take the whole process down
    client.on(eventName, async (...args: unknown[]) => {
      try {
        await handler(client, ...args);
      } catch (error) {
        console.error(`Event ${eventName} failed:`, error);
      }
    });
  }
}

async function loadCommands() {
  const directory = new URL("./commands/", import.meta.url);
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    client.categories.add(entry.name);
    const category = new URL(`${entry.name}/`, directory);
    for (const file of (await readdir(category)).filter(isModule)) {
      const command: Command = (await import(new URL(file, category).href))
        .default;
      const commandName = file.split(".")[0]!;
      console.log(`Loading command ${commandName}`);
      client.commands.set(commandName.toLowerCase(), command);
    }
  }
}

client.on("error", (error) => console.error("Discord client error:", error));

await loadEvents();
await loadCommands();

registerPlayerEvents(client);
const ytDlpVersion = await getYtDlpVersion();
if (ytDlpVersion) console.log(`Using yt-dlp ${ytDlpVersion} for YouTube`);
else console.warn("yt-dlp is not installed, YouTube songs may not play");
await client.player.extractors.register(
  YoutubeExtractor,
  // Without yt-dlp the extractor falls back to its own YouTube client
  ytDlpVersion ? { createStream: createYtDlpStream, disablePlayer: true } : {}
);
await client.player.extractors.loadMulti(DefaultExtractors);

if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not set");
await mongoose.connect(process.env.MONGO_URL);
console.log("DATABASE CONNECTED");

await client.login(process.env.token);
http.listen(DASHBOARD_PORT, () => {
  console.log(`listening on *:${DASHBOARD_PORT}`);
});
