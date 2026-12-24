import { motion, type MotionValue } from 'framer-motion'

import {
  REEL_CARD_HEIGHT,
  REEL_CARD_WIDTH,
  REEL_GAP,
  type ReelItem,
} from '@/features/roulette/lib/reel'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

const CARD_SIZE = { width: REEL_CARD_WIDTH, height: REEL_CARD_HEIGHT }

type RouletteReelProps = {
  items: ReelItem[]
  x: MotionValue<number>
}

function ReelCard({ movie }: { movie: ReelItem }) {
  if (!movie) return <div className="shrink-0" style={CARD_SIZE} />

  const poster = getTmdbImageUrl(movie.poster_path, 'w342')

  return (
    <div className="shrink-0 overflow-hidden rounded-md bg-card" style={CARD_SIZE}>
      {poster ? (
        <img src={poster} alt="" className="size-full object-cover" />
      ) : (
        <span className="display flex size-full items-center p-4 text-left text-xl">
          {movie.title}
        </span>
      )}
    </div>
  )
}

export function RouletteReel({ items, x }: RouletteReelProps) {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
    >
      <div className="relative" style={{ height: REEL_CARD_HEIGHT }}>
        <motion.div className="absolute left-1/2 top-0 flex" style={{ x, gap: REEL_GAP }}>
          {items.map((movie, index) => (
            <ReelCard key={index} movie={movie} />
          ))}
        </motion.div>
        <div className="absolute left-1/2 top-0 -translate-x-1/2">
          <div className="frame frame-on" style={CARD_SIZE} />
        </div>
      </div>
    </div>
  )
}
