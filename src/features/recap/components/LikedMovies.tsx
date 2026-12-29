import { Link } from 'react-router-dom'

import { Stars } from '@/features/diary/components/Stars'
import { formatStars, MAX_STARS } from '@/features/diary/lib/rating'
import { MoviePoster } from '@/features/movies/components/MoviePoster'
import { MovieRow } from '@/features/movies/components/MovieRow'
import type { WatchedMovie } from '@/features/recap/lib/yearRecap'

const LIKED_RATING = 4
const MAX_MOVIES = 20

export function LikedMovies({ movies }: { movies: WatchedMovie[] }) {
  const liked = movies
    .flatMap(({ movie, rating }) =>
      rating !== null && rating >= LIKED_RATING ? { movie, rating } : [],
    )
    .slice(0, MAX_MOVIES)
  if (liked.length === 0) return null

  return (
    <MovieRow title="Os que você mais curtiu">
      {liked.map(({ movie, rating }) => (
        <li key={movie.id} className="w-36 sm:w-44">
          <Link to={`/movie/${movie.id}`} className="group relative block outline-none">
            <MoviePoster movie={movie} />
            <h3 className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug">
              {movie.title}
            </h3>
            <Stars value={rating} className="mt-1.5 text-lg" />
            <span className="sr-only">{`Sua nota: ${formatStars(rating)} de ${MAX_STARS}`}</span>
          </Link>
        </li>
      ))}
    </MovieRow>
  )
}
