import axios from "axios";

export interface Genre {
  id: number;
  name: string;
}

export interface MovieSummary {
  id: number;
  title: string;
  genre_ids: number[];
}

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  vote_count: number;
  overview: string;
  genres: Genre[];
  production_companies: { name: string }[];
  release_date: string;
  budget: number;
  revenue: number;
}

async function tmdb<T>(path: string, params: Record<string, unknown> = {}) {
  try {
    const { data } = await axios.get<T>(`https://api.themoviedb.org/3${path}`, {
      params: { api_key: process.env.tmdbkey, language: "en-US", ...params },
    });
    return data;
  } catch (error) {
    // The axios error holds the request url, which contains the api key
    throw new Error(
      `TMDB request ${path} failed: ${error instanceof Error ? error.message : error}`
    );
  }
}

export const getGenres = async () =>
  (await tmdb<{ genres: Genre[] }>("/genre/movie/list")).genres;

export const getPopular = async () =>
  (await tmdb<{ results: MovieSummary[] }>("/movie/popular", { page: 1 }))
    .results;

/** Returns null when the genre does not exist. */
export const getPopularWithGenre = async (genreName: string, page = 1) => {
  const genre = (await getGenres()).find(
    (g) => g.name.toLowerCase() === genreName.toLowerCase()
  );
  if (!genre) return null;
  const data = await tmdb<{ results: MovieSummary[] }>("/discover/movie", {
    with_genres: genre.id,
    page,
  });
  return data.results;
};

export const getMovieById = (movieId: number) =>
  tmdb<Movie>(`/movie/${movieId}`);

/** Returns the id of the first match, or null. */
export const searchMovie = async (query: string) => {
  const data = await tmdb<{ results: MovieSummary[] }>("/search/movie", {
    query,
    page: 1,
  });
  return data.results[0]?.id ?? null;
};
