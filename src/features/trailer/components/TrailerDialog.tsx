import { X } from 'lucide-react'
import { useId } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'
import { useModalDialog } from '@/hooks/useModalDialog'
import type { SaveableMovie } from '@/types/saved-movie'
import type { MovieVideo } from '@/types/tmdb/video'
import { getReleaseYear } from '@/utils/movie'

type TrailerDialogProps = {
  movie: SaveableMovie
  video: MovieVideo
  onClose: () => void
}

function getEmbedUrl(video: MovieVideo, isInPortuguese: boolean): string {
  const params = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', hl: 'pt-BR' })
  if (!isInPortuguese) {
    params.set('cc_load_policy', '1')
    params.set('cc_lang_pref', 'pt')
  }
  return `https://www.youtube.com/embed/${video.key}?${params}`
}

function getSubtitledSearchUrl(movie: SaveableMovie): string {
  const terms = [movie.title, getReleaseYear(movie.release_date), 'trailer legendado']
  const params = new URLSearchParams({ search_query: terms.filter(Boolean).join(' ') })
  return `https://www.youtube.com/results?${params}`
}

export function TrailerDialog({ movie, video, onClose }: TrailerDialogProps) {
  const dialogRef = useModalDialog()
  const titleId = useId()
  const isInPortuguese = video.iso_639_1 === 'pt'

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className="dark m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-black text-fg duration-300 animate-in fade-in open:flex lg:px-[5vw]"
    >
      <div className="m-auto w-[min(100%,calc((100dvh-var(--bars))*16/9))] [--bars:8rem] [@media(max-height:30rem)]:[--bars:5.5rem]">
        <div className="flex items-center justify-between gap-4 pb-2 pl-4 pr-2 sm:px-0">
          <h2 id={titleId} className="display truncate py-1 text-2xl lg:text-3xl">
            {movie.title}
          </h2>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Fechar trailer"
            onClick={() => dialogRef.current?.close()}
          >
            <X className="size-5" />
          </Button>
        </div>

        <iframe
          title={`Trailer de ${movie.title}`}
          src={getEmbedUrl(video, isInPortuguese)}
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />

        {isInPortuguese ? null : (
          <p className="px-4 pt-3 text-sm text-muted sm:px-0">
            Não encontramos este trailer em português.{' '}
            <a
              href={getSubtitledSearchUrl(movie)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded font-medium text-fg underline underline-offset-4 hover:text-accent"
            >
              Procurar legendado no YouTube
            </a>
          </p>
        )}
      </div>

      <div aria-hidden="true" className="curtain curtain-half left-0 origin-left" />
      <div aria-hidden="true" className="curtain curtain-half right-0 origin-right" />
    </dialog>,
    document.body,
  )
}
