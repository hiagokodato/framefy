import { createBrowserRouter } from 'react-router-dom'

import { RootLayout } from '@/layouts/RootLayout'
import {
  DiaryPage,
  ExplorePage,
  FavoritesPage,
  HomePage,
  MoodPage,
  MovieDetailsPage,
  NotFoundPage,
  RootErrorPage,
  RoulettePage,
  SearchPage,
  WatchlistPage,
} from '@/routes/lazyPages'

export const router = createBrowserRouter([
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
        path: '/movie/:id',
        element: <MovieDetailsPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
