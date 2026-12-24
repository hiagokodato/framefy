import type { MovieVideo } from '@/types/tmdb/video'

const TRAILER_TYPES = ['Trailer', 'Teaser']
const CALLED_TRAILER = /trailer|teaser/i
const TV_AD = /\b(chamada|comercial|spot|sbt|globo|megapix|sess[aã]o|feriad[aã]o)\b/i
const DUBBED = /\bdub(bed|lad[oa])?\b/i
const SUBTITLED = /\bleg(endad[oa])?\b/i

const PREFERENCES: ((video: MovieVideo) => boolean)[] = [
  (video) => video.iso_3166_1 === 'BR',
  (video) => CALLED_TRAILER.test(video.name),
  (video) => DUBBED.test(video.name) === (video.iso_639_1 === 'pt'),
  (video) => video.type === 'Trailer',
  (video) => !SUBTITLED.test(video.name),
  (video) => video.official,
]

function isTrailer({ site, type, name, iso_639_1: language }: MovieVideo): boolean {
  if (site !== 'YouTube' || !TRAILER_TYPES.includes(type)) return false
  if (CALLED_TRAILER.test(name)) return true
  return type === 'Trailer' ? !TV_AD.test(name) : language !== 'pt'
}

function getScore(video: MovieVideo): number {
  return PREFERENCES.reduce((score, prefers) => score * 2 + Number(prefers(video)), 0)
}

export function pickTrailer(
  videos: MovieVideo[] = [],
  language: string | undefined,
): MovieVideo | undefined {
  return videos
    .filter((video) => video.iso_639_1 === language && isTrailer(video))
    .sort((a, b) => getScore(b) - getScore(a))[0]
}
