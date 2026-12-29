import axios from 'axios'

import { TMDB_LANGUAGE } from '@/utils/env'

import { toTmdbApiError } from './errors'

export const tmdbClient = axios.create({
  baseURL: '/api/tmdb',
  headers: { Accept: 'application/json' },
  params: { language: TMDB_LANGUAGE },
})

tmdbClient.interceptors.response.use(undefined, (error) => Promise.reject(toTmdbApiError(error)))
