import { MovieCard } from '@/features/movies/components/MovieCard'
import { savedMovieToCardMovie, type SavedMovie } from '@/types/saved-movie'

export function SavedMoviesGrid({ movies }: { movies: SavedMovie[] }) {
  return (
    <div className="poster-grid mt-10">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={savedMovieToCardMovie(movie)} />
      ))}
    </div>
  )
}
