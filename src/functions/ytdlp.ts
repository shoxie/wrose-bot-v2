import { execFile, spawn } from "node:child_process";
import type { Readable } from "node:stream";
import { promisify } from "node:util";
import type { Track } from "discord-player";

const START_TIMEOUT = 30_000;

const binary = () => process.env.YTDLP_PATH || "yt-dlp";

/** Returns the installed yt-dlp version, or null when it is not installed. */
export async function getYtDlpVersion() {
  try {
    const { stdout } = await promisify(execFile)(binary(), ["--version"]);
    return stdout.trim();
  } catch {
    return null;
  }
}

/** Streams the audio of a track, and fails if yt-dlp cannot get any. */
export async function createYtDlpStream(track: Track): Promise<Readable> {
  const cookies = process.env.YTDLP_COOKIES;
  const child = spawn(
    binary(),
    [
      "--quiet",
      "--no-warnings",
      "--no-playlist",
      // YouTube needs a JavaScript runtime: use the one running the bot
      "--js-runtimes",
      `node:${process.execPath}`,
      ...(cookies ? ["--cookies", cookies] : []),
      "--format",
      track.live ? "best[height<=360]/best" : "bestaudio/best",
      "--output",
      "-",
      "--",
      track.url,
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );
  const { stdout, stderr } = child;

  let errors = "";
  stderr.setEncoding("utf8").on("data", (text: string) => {
    errors = (errors + text).slice(-2000);
  });
  // The player closes the stream when a song is skipped or stopped
  stdout.once("close", () => child.kill());

  const timer = setTimeout(() => child.kill(), START_TIMEOUT);
  try {
    await new Promise<void>((resolve, reject) => {
      child.once("error", reject);
      child.once("close", (code) =>
        reject(new Error(`yt-dlp exited with ${code}: ${errors.trim()}`))
      );
      stdout.once("readable", () => {
        if (stdout.readableLength > 0) resolve();
        // Nothing was sent: let the stream end so that "close" fires
        else stdout.resume();
      });
    });
  } finally {
    clearTimeout(timer);
  }
  child.once("close", (code) => {
    if (code) console.error(`yt-dlp stopped with ${code}: ${errors.trim()}`);
  });
  return stdout;
}
