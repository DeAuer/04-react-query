import { useEffect, useState } from "react";
import css from "./App.module.css";
import SearchBar from "../SearchBar/SearchBar";
import fetchMovies from "@/services/movieService";
import type { Movie } from "@/types/movie";
import toast, { Toaster } from "react-hot-toast";
import MovieModal from "../MovieModal/MovieModal";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieGrid from "../MovieGrid/MovieGrid";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";
import type { ComponentType } from "react";

type ModuleWithDefault<T> = { default: T };

const ReactPaginate = (
  ReactPaginateModule as unknown as ModuleWithDefault<
    ComponentType<ReactPaginateProps>
  >
).default;

function App() {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const { data, isLoading, isError, isSuccess } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies(query, page),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  });

  const [selectedMovie, setSelectedMovie] = useState<null | Movie>(null);

  const totalPages = data?.total_pages ?? 0;

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
  };
  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  function searchHandler(query: string) {
    setPage(1);
    setQuery(query);
  }

  useEffect(() => {
    if (isSuccess && (data?.results ?? []).length === 0) {
      toast.error("No movies found for your request.");
    }
  }, [data?.results, isSuccess]);

  return (
    <div className={css.app}>
      <SearchBar onSubmit={searchHandler} />
      {(data?.results ?? []).length > 0 && !isLoading && !isError && (
        <MovieGrid movies={data?.results ?? []} onSelect={handleSelectMovie} />
      )}
      {isSuccess && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {selectedMovie !== null && (
        <MovieModal onClose={handleCloseModal} movie={selectedMovie} />
      )}
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      <Toaster />
    </div>
  );
}

export default App;
