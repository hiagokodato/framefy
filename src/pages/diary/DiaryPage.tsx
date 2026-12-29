import { DatabaseBackup, Search, Ticket } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { LinkTabs } from '@/components/ui/link-tabs'
import { PageHeader } from '@/components/ui/page-header'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { DiaryRecap } from '@/features/recap/components/DiaryRecap'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useDiaryStore } from '@/stores/diaryStore'
import { formatCount } from '@/utils/movie'

import { DiarySessions } from './DiarySessions'

export function DiaryPage() {
  const [searchParams] = useSearchParams()
  const isRecap = searchParams.get('tab') === 'recap'
  usePageTitle(isRecap ? 'Retrospectiva' : 'Diário')
  const entries = useDiaryStore((state) => state.entries)
  const isEmpty = entries.length === 0

  return (
    <div className="pb-16">
      <div className="container-page pt-6 lg:pt-10">
        <PageHeader
          title="Diário"
          description={
            isEmpty
              ? 'Os filmes que você já viu ficam aqui.'
              : `${formatCount(entries.length, 'sessão registrada', 'sessões registradas')} neste aparelho.`
          }
        >
          {isEmpty ? null : (
            <div className="flex flex-wrap gap-3">
              <Link to="/data" className={buttonVariants({ size: 'lg' })}>
                <DatabaseBackup className="size-5" />
                Fazer backup
              </Link>
              <Link to="/search" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                <Search className="size-5" />
                Buscar um filme
              </Link>
            </div>
          )}
        </PageHeader>
        <LinkTabs
          label="Sessões e retrospectiva"
          tabs={[
            { label: 'Sessões', search: '', isSelected: !isRecap },
            { label: 'Retrospectiva', search: 'tab=recap', isSelected: isRecap },
          ]}
        />

        {isEmpty ? (
          <SavedMoviesEmptyState
            icon={Ticket}
            title="Seu diário está em branco"
            description={
              isRecap
                ? 'Abra a página de um filme e toque em “Já vi” para guardar quando você viu. O resumo do seu ano aparece aqui.'
                : 'Abra a página de um filme e toque em “Já vi” para guardar a data, sua nota e um comentário.'
            }
          />
        ) : null}
        {isEmpty || isRecap ? null : <DiarySessions entries={entries} />}
      </div>
      {isRecap && !isEmpty ? <DiaryRecap /> : null}
    </div>
  )
}
