import type { Movie } from "@/types/movie";
import axios from "axios";

interface MovieResponse {
  results: Movie[];
  total_pages: number;
}

export default async function fetchMovies(
  query: string,
  page: number,
): Promise<MovieResponse> {
  const response = await axios.get<MovieResponse>(
    `https://api.themoviedb.org/3/search/movie`,
    {
      params: { query, page, hitsPerPage: 10 },
      headers: { Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}` },
    },
  );

  return response.data;
}
