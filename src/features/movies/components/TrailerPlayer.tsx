import { Play } from 'lucide-react'
import { useState } from 'react'

const MISSING_THUMBNAIL_WIDTH = 120

type TrailerPlayerProps = {
  videoKey: string
  title: string
}

function focusPlayer(player: HTMLIFrameElement | null) {
  player?.focus()
}

export function TrailerPlayer({ videoKey, title }: TrailerPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [thumbnail, setThumbnail] = useState('maxresdefault')

  if (isPlaying) {
    return (
      <iframe
        ref={focusPlayer}
        title={`Trailer de ${title}`}
        src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`}
        className="aspect-video w-full rounded-md bg-black"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    )
  }

  return (
    <button
      type="button"
      aria-label={`Assistir ao trailer de ${title}`}
      onClick={() => setIsPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-md bg-card"
    >
      <img
        src={`https://i.ytimg.com/vi/${videoKey}/${thumbnail}.jpg`}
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
  )
}
