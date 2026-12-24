import { MovieCard } from '@/features/movies/components/MovieCard'
import { useTrendingMovies } from '@/hooks/useTrendingMovies'

export function SearchSuggestions() {
  const { data } = useTrendingMovies()
  if (!data) return null

  return (
    <section>
      <h2 className="display text-3xl lg:text-4xl">Em alta hoje</h2>
      <div className="poster-grid mt-6">
        {data.results.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  )
}
