// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { renderRecapImage } from '@/features/recap/lib/renderRecapImage'
import { canShareFile, shareFile } from '@/features/recap/lib/shareFile'
import { downloadFile } from '@/lib/downloadFile'
import { DiaryPage } from '@/pages/diary/DiaryPage'
import { fetchMovieSummary, TmdbApiError } from '@/services/tmdb'
import { useDiaryStore } from '@/stores/diaryStore'
import { diaryEntry, savedMovie } from '@/test/fixtures'
import { advanceTime, click, render, stubResizeObserver } from '@/test/render'
import type { MovieSummary } from '@/types/tmdb/movie'

vi.mock('@/features/recap/lib/renderRecapImage', () => ({ renderRecapImage: vi.fn() }))
vi.mock('@/features/recap/lib/shareFile', () => ({ canShareFile: vi.fn(), shareFile: vi.fn() }))
vi.mock('@/lib/downloadFile', () => ({ downloadFile: vi.fn() }))
vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  fetchMovieSummary: vi.fn(),
}))

const RECAP = '/diary?tab=recap'

const DRAMA = { id: 18, name: 'Drama' }
const COMEDY = { id: 35, name: 'Comédia' }

const summaries: Record<number, MovieSummary> = {
  1: { runtime: 120, genres: [DRAMA] },
  2: { runtime: 95, genres: [COMEDY, DRAMA] },
  3: { runtime: 60, genres: [COMEDY] },
}

const entries = [
  diaryEntry(1, { watchedOn: '2026-12-01', rating: 5, note: 'Chorei no final.' }),
  diaryEntry(2, { watchedOn: '2026-03-10', rating: 4 }),
  diaryEntry(3, { watchedOn: '2025-06-15', rating: 2 }),
  diaryEntry(4, { watchedOn: '2026-01-05', rating: null, movie: savedMovie(1) }),
]

const image = {
  file: new File(['imagem'], 'framefy-2026.jpg', { type: 'image/jpeg' }),
  url: 'data:image/jpeg;base64,aW1hZ2Vt',
}

const headings = (container: HTMLElement) =>
  [...container.querySelectorAll('h2')].map((heading) => heading.textContent)

const numbers = (container: HTMLElement) =>
  Object.fromEntries(
    [...container.querySelectorAll('dt')].map((label) => [
      label.textContent,
      label.nextElementSibling?.textContent,
    ]),
  )

const link = (container: HTMLElement, name: string) =>
  [...container.querySelectorAll('a')].find((element) => element.textContent === name)

async function open(url: string) {
  const page = await render(<DiaryPage />, [url])
  await advanceTime(5000)
  return page
}

beforeEach(() => {
  vi.useFakeTimers()
  stubResizeObserver()
  useDiaryStore.setState({ entries })
  vi.mocked(fetchMovieSummary).mockImplementation(async (id) => summaries[id])
  vi.mocked(renderRecapImage).mockResolvedValue(image)
  vi.mocked(canShareFile).mockReturnValue(true)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('DiaryPage', () => {
  it('goes from the sessions to the recap and back with the tabs', async () => {
    const { container, router } = await open('/diary')
    expect(headings(container)).toContain('dezembro de 2026')
    expect(fetchMovieSummary).not.toHaveBeenCalled()

    await act(async () => link(container, 'Retrospectiva')?.click())
    await advanceTime(1000)
    expect(router.state.location.search).toBe('?tab=recap')
    expect(headings(container)).toEqual([
      'Seu 2026 em filmes',
      'Gêneros mais vistos',
      'Suas notas',
      'Os que você mais curtiu',
      'Mostre para os amigos',
    ])

    await act(async () => link(container, 'Sessões')?.click())
    expect(router.state.location.search).toBe('')
    expect(headings(container)).toContain('dezembro de 2026')
  })

  it('adds up the latest year, with the movies seen again', async () => {
    const { container } = await open(RECAP)

    expect(numbers(container)).toEqual({
      'Tempo assistindo': '5h 35min',
      Filmes: '2',
      Sessões: '3',
      'Nota média': '4,5',
    })
  })

  it('shows what the diary knows while the movies load', async () => {
    vi.mocked(fetchMovieSummary).mockReturnValue(new Promise(() => {}))

    const { container } = await open(RECAP)

    expect(numbers(container)).toEqual({
      'Tempo assistindo': expect.stringContaining('Carregando…'),
      Filmes: '2',
      Sessões: '3',
      'Nota média': '4,5',
    })
    expect(headings(container)).toEqual([
      'Seu 2026 em filmes',
      'Gêneros mais vistos',
      'Suas notas',
      'Os que você mais curtiu',
    ])
  })

  it('shows another year, and keeps the focus on the year field', async () => {
    const { container, router } = await open(RECAP)
    const select = container.querySelector('select')
    select?.focus()

    await act(async () => {
      if (select) select.value = '2025'
      select?.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await advanceTime(1000)

    expect(router.state.location.search).toBe('?tab=recap&year=2025')
    expect(headings(container)[0]).toBe('Seu 2025 em filmes')
    expect(numbers(container)).toMatchObject({ 'Tempo assistindo': '1h', Filmes: '1' })
    expect(document.activeElement).toBe(select)
  })

  it('opens the latest year when the one in the address has no session', async () => {
    const { container } = await open(`${RECAP}&year=1999`)

    expect(headings(container)[0]).toBe('Seu 2026 em filmes')
  })

  it('has no year field when the diary has only one year', async () => {
    useDiaryStore.setState({ entries: [diaryEntry(1)] })

    const { container } = await open(RECAP)

    expect(container.querySelector('select')).toBeNull()
  })

  it('says how many sessions stayed out because they have no date', async () => {
    useDiaryStore.setState({ entries: [...entries, diaryEntry(5, { watchedOn: null })] })

    const { container } = await open(RECAP)

    expect(numbers(container)).toMatchObject({ Sessões: '3' })
    expect(container.textContent).toContain('1 sessão sem data ficou de fora.')
  })

  it('asks for the dates when no session has one', async () => {
    useDiaryStore.setState({ entries: [diaryEntry(1, { watchedOn: null })] })

    const { container } = await open(RECAP)

    expect(headings(container)).toEqual(['Faltam as datas'])
    expect(link(container, 'Ver o diário')?.getAttribute('href')).toBe('/diary')
  })

  it('explains what shows up here while the diary is empty', async () => {
    useDiaryStore.setState({ entries: [] })

    const { container } = await open(RECAP)

    expect(headings(container)).toEqual(['Seu diário está em branco'])
    expect(container.textContent).toContain('O resumo do seu ano aparece aqui.')
  })

  it('warns that the time is incomplete when a movie fails, and tries only that one again', async () => {
    vi.mocked(fetchMovieSummary).mockImplementation(async (id) => {
      if (id === 2) throw new Error('TMDB fora do ar')
      return summaries[id]
    })
    const { container } = await open(RECAP)
    expect(numbers(container)).toMatchObject({ 'Tempo assistindo': '4h' })
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'As horas e os gêneros estão incompletos: 1 filme não carregou.',
    )
    expect(container.textContent).not.toContain('sem duração no TMDB')
    expect(headings(container)).not.toContain('Mostre para os amigos')

    vi.mocked(fetchMovieSummary)
      .mockClear()
      .mockImplementation(async (id) => summaries[id])
    await click(container, 'Tentar de novo')
    await advanceTime(1000)

    expect(vi.mocked(fetchMovieSummary).mock.calls).toEqual([[2]])
    expect(numbers(container)).toMatchObject({ 'Tempo assistindo': '5h 35min' })
    expect(container.querySelector('[role="alert"]')).toBeNull()
    expect(headings(container)).toContain('Mostre para os amigos')
  })

  it('still shows what the diary knows when no movie loads', async () => {
    vi.mocked(fetchMovieSummary).mockRejectedValue(new Error('TMDB fora do ar'))

    const { container } = await open(RECAP)

    expect(numbers(container)).toEqual({
      'Tempo assistindo': '–',
      Filmes: '2',
      Sessões: '3',
      'Nota média': '4,5',
    })
    expect(container.textContent).toContain('As horas e os gêneros não carregaram.')
    expect(headings(container)).toEqual([
      'Seu 2026 em filmes',
      'Suas notas',
      'Os que você mais curtiu',
    ])
  })

  it('keeps the totals on the page when an update of them fails', async () => {
    const { container } = await open(RECAP)
    await advanceTime(61 * 60 * 1000)
    vi.mocked(fetchMovieSummary).mockClear().mockRejectedValue(new Error('TMDB fora do ar'))

    await act(async () => {
      window.dispatchEvent(new Event('offline'))
      window.dispatchEvent(new Event('online'))
    })
    await advanceTime(5000)

    expect(fetchMovieSummary).toHaveBeenCalled()
    expect(numbers(container)).toMatchObject({ 'Tempo assistindo': '5h 35min' })
    expect(container.querySelector('[role="alert"]')).toBeNull()
    expect(renderRecapImage).toHaveBeenCalledTimes(1)
  })

  it('says that the time leaves out a movie that TMDB removed, without asking to try again', async () => {
    vi.mocked(fetchMovieSummary).mockImplementation(async (id) => {
      if (id === 2) throw new TmdbApiError('Não encontrado.', { status: 404 })
      return summaries[id]
    })

    const { container } = await open(RECAP)

    expect(numbers(container)).toMatchObject({ 'Tempo assistindo': '4h' })
    expect(container.textContent).toContain('O tempo não inclui 1 filme sem duração no TMDB.')
    expect(container.querySelector('[role="alert"]')).toBeNull()
  })

  it('highlights the movies with four stars or more, up to 20', async () => {
    useDiaryStore.setState({ entries: [diaryEntry(1, { rating: 3.5 }), diaryEntry(2)] })
    const { container } = await open(RECAP)
    const titles = () => [...container.querySelectorAll('h3')].map((title) => title.textContent)
    expect(titles()).toEqual(['Filme 2'])

    const many = Array.from({ length: 25 }, (_, index) => diaryEntry(index + 1))
    await act(async () => useDiaryStore.setState({ entries: many }))
    expect(titles()).toHaveLength(20)
  })

  it('leaves the rating parts out when nothing was rated', async () => {
    useDiaryStore.setState({ entries: [diaryEntry(1, { rating: null })] })

    const { container } = await open(RECAP)

    expect(numbers(container)).toMatchObject({ 'Nota média': '–' })
    expect(headings(container)).toEqual([
      'Seu 2026 em filmes',
      'Gêneros mais vistos',
      'Mostre para os amigos',
    ])
  })

  it('makes the image from the totals of the year, without the comments', async () => {
    await open(RECAP)

    expect(vi.mocked(renderRecapImage).mock.calls).toEqual([
      [
        {
          year: '2026',
          minutes: 335,
          movieCount: 2,
          sessionCount: 3,
          averageRating: 4.5,
          genres: [
            { name: 'Drama', count: 3 },
            { name: 'Comédia', count: 1 },
          ],
          posterPaths: ['/poster-1.jpg', '/poster-2.jpg'],
        },
      ],
    ])
  })

  it('gives the image only the three main genres and the first three posters', async () => {
    const genres = ['Ação', 'Drama', 'Ficção científica', 'Terror'].map((name, id) => ({
      id,
      name,
    }))
    vi.mocked(fetchMovieSummary).mockResolvedValue({ runtime: 90, genres })
    useDiaryStore.setState({
      entries: [
        diaryEntry(1, { rating: 5 }),
        diaryEntry(2, { rating: 4.5, movie: savedMovie(2, { poster_path: null }) }),
        diaryEntry(3, { rating: 4 }),
        diaryEntry(4, { rating: 3 }),
        diaryEntry(5, { rating: 2 }),
      ],
    })

    await open(RECAP)

    const [content] = vi.mocked(renderRecapImage).mock.calls[0]
    expect(content.genres.map(({ name }) => name)).toEqual(['Ação', 'Drama', 'Ficção científica'])
    expect(content.posterPaths).toEqual(['/poster-1.jpg', '/poster-3.jpg', '/poster-4.jpg'])
  })

  it('downloads and shares the image', async () => {
    vi.mocked(shareFile).mockResolvedValue('shared')
    const { container } = await open(RECAP)
    expect(container.querySelector('img[src^="data:"]')?.getAttribute('alt')).toBe(
      'Meu 2026 em filmes: 5h 35min, 2 filmes.',
    )

    await click(container, 'Baixar imagem')
    await click(container, 'Compartilhar')

    expect(downloadFile).toHaveBeenCalledWith(image.file)
    expect(shareFile).toHaveBeenCalledWith(image.file)
    expect(container.querySelector('[role="alert"]')).toBeNull()
  })

  it('offers only the download in a browser that cannot share files', async () => {
    vi.mocked(canShareFile).mockReturnValue(false)

    const { container } = await open(RECAP)

    const buttons = [...container.querySelectorAll('button')].map((button) => button.textContent)
    expect(buttons).toContain('Baixar imagem')
    expect(buttons).not.toContain('Compartilhar')
  })

  it('suggests the download when sharing fails, but not when it is cancelled', async () => {
    vi.mocked(shareFile).mockResolvedValueOnce('cancelled').mockResolvedValueOnce('failed')
    const { container } = await open(RECAP)

    await click(container, 'Compartilhar')
    expect(container.querySelector('[role="alert"]')).toBeNull()

    await click(container, 'Compartilhar')
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Baixe a imagem')
  })

  it('offers to try again when the image is not created', async () => {
    vi.mocked(renderRecapImage).mockRejectedValue(new Error('This browser has no canvas'))
    const { container } = await open(RECAP)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'A imagem não foi criada.',
    )

    vi.mocked(renderRecapImage).mockResolvedValue(image)
    await click(container, 'Tentar de novo')
    await advanceTime(1000)

    expect(container.querySelector('img[src^="data:"]')).not.toBeNull()
  })
})
