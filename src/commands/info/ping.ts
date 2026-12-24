import type { Command } from "../../client.js";

export default {
  // Not implemented yet
  run: () => {},
  help: {
    name: "ping",
    usage: "ping",
    enabled: false,
    category: "info",
  },
} satisfies Command;
