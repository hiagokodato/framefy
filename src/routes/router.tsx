import { createBrowserRouter, type RouteObject } from 'react-router-dom'

import { RootLayout } from '@/layouts/RootLayout'
import { RootErrorPage } from '@/pages/errors/RootErrorPage'
import {
  DataPage,
  DiaryPage,
  ExplorePage,
  FavoritesPage,
  HomePage,
  MoodPage,
  MovieDetailsPage,
  NotFoundPage,
  RoulettePage,
  SearchPage,
  WatchlistPage,
} from '@/routes/lazyPages'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RootErrorPage />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/search',
        element: <SearchPage />,
      },
      {
        path: '/explore',
        element: <ExplorePage />,
      },
      {
        path: '/mood',
        element: <MoodPage />,
      },
      {
        path: '/roulette',
        element: <RoulettePage />,
      },
      {
        path: '/favorites',
        element: <FavoritesPage />,
      },
      {
        path: '/watchlist',
        element: <WatchlistPage />,
      },
      {
        path: '/diary',
        element: <DiaryPage />,
      },
      {
        path: '/data',
        element: <DataPage />,
      },
      {
        path: '/movie/:id',
        element: <MovieDetailsPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
