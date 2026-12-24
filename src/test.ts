import "dotenv/config";
import { getPopular } from "./functions/tmdb.js";

const action = (await getPopular()).filter((r) => r.genre_ids.includes(28));
console.log(action);
