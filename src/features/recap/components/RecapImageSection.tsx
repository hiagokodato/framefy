import { useQuery } from '@tanstack/react-query'
import { Download, Share2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { InlineError } from '@/components/ui/inline-error'
import { renderRecapImage, type RecapImageContent } from '@/features/recap/lib/renderRecapImage'
import { canShareFile, shareFile } from '@/features/recap/lib/shareFile'
import { downloadFile } from '@/lib/downloadFile'
import { formatCount, formatRuntime } from '@/utils/movie'

export function RecapImageSection({ content }: { content: RecapImageContent }) {
  const [hasShareFailed, setHasShareFailed] = useState(false)
  const image = useQuery({
    queryKey: ['recap-image', content],
    queryFn: () => renderRecapImage(content),
    staleTime: Infinity,
  })
  const file = image.data?.file

  const share = async (fileToShare: File) => {
    setHasShareFailed((await shareFile(fileToShare)) === 'failed')
  }

  return (
    <section className="container-page">
      <h2 className="display text-3xl lg:text-4xl">Mostre para os amigos</h2>

      {image.isError ? (
        <InlineError
          message="A imagem não foi criada."
          onRetry={() => void image.refetch()}
          className="mt-4 text-muted"
        />
      ) : (
        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
          {image.data ? (
            <img
              src={image.data.url}
              alt={`Meu ${content.year} em filmes: ${[
                formatRuntime(content.minutes),
                formatCount(content.movieCount, 'filme', 'filmes'),
              ]
                .filter(Boolean)
                .join(', ')}.`}
              className="aspect-[9/16] w-64 rounded-xl"
            />
          ) : (
            <div className="aspect-[9/16] w-64 animate-pulse rounded-xl bg-card" />
          )}

          <div className="max-w-md">
            <p className="text-pretty text-muted">
              A imagem tem o formato dos stories e do status. Ela é criada no seu aparelho, e seus
              comentários não aparecem.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {file && canShareFile(file) ? (
                <Button variant="primary" size="lg" onClick={() => void share(file)}>
                  <Share2 className="size-5" />
                  Compartilhar
                </Button>
              ) : null}
              <Button size="lg" disabled={!file} onClick={() => file && downloadFile(file)}>
                <Download className="size-5" />
                Baixar imagem
              </Button>
            </div>
            {hasShareFailed ? (
              <p role="alert" className="mt-4 text-pretty font-medium text-accent">
                Não foi possível compartilhar daqui. Baixe a imagem e envie pelo aplicativo.
              </p>
            ) : null}
          </div>
        </div>
      )}
    </section>
  )
}
