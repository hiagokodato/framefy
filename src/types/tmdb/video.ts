export type MovieVideo = {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
  iso_639_1: string
  iso_3166_1: string
  published_at?: string
}

export type MovieVideosResponse = {
  results: MovieVideo[]
}
