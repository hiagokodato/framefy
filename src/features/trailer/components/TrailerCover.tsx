import { Play } from 'lucide-react'
import { useState } from 'react'

import { TrailerDialog } from '@/features/trailer/components/TrailerDialog'
import type { SaveableMovie } from '@/types/saved-movie'
import type { MovieVideo } from '@/types/tmdb/video'

const MISSING_THUMBNAIL_WIDTH = 120

type TrailerCoverProps = {
  movie: SaveableMovie
  video: MovieVideo
}

export function TrailerCover({ movie, video }: TrailerCoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [thumbnail, setThumbnail] = useState('maxresdefault')

  return (
    <section>
      <h2 className="display text-3xl lg:text-4xl">Trailer</h2>
      <button
        type="button"
        aria-label={`Assistir ao trailer de ${movie.title}`}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="group relative mt-5 block aspect-video w-full overflow-hidden rounded-md bg-card"
      >
        <img
          src={`https://i.ytimg.com/vi/${video.key}/${thumbnail}.jpg`}
          alt=""
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth <= MISSING_THUMBNAIL_WIDTH) {
              setThumbnail('hqdefault')
            }
          }}
          className="size-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
          <span className="flex size-20 items-center justify-center rounded-full bg-primary text-white transition-transform group-hover:scale-110">
            <Play className="ml-1 size-8 fill-current" />
          </span>
        </span>
      </button>
      {isOpen ? (
        <TrailerDialog movie={movie} video={video} onClose={() => setIsOpen(false)} />
      ) : null}
    </section>
  )
}
