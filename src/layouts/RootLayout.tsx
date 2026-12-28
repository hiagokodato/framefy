import { motion, MotionConfig } from 'framer-motion'
import { Suspense, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'

import { AppNavbar } from '@/components/navigation/AppNavbar'
import { MobileNavDrawer } from '@/components/navigation/MobileNavDrawer'
import { useThemeMode } from '@/hooks/useThemeMode'

export function RootLayout() {
  useThemeMode()
  const { pathname } = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-card focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold"
        >
          Pular para o conteúdo
        </a>
        <AppNavbar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <MobileNavDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

        <Suspense
          fallback={
            <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center text-muted">
              Carregando…
            </div>
          }
        >
          <motion.main
            id="main"
            key={pathname}
            className="flex min-h-[calc(100dvh-4rem)] flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.main>
        </Suspense>

        <footer className="border-t border-border">
          <div className="container-page py-8 text-sm text-muted">
            <nav aria-label="Rodapé">
              <Link
                to="/data"
                className="rounded font-medium text-fg/80 transition-colors hover:text-fg"
              >
                Seus dados e backup
              </Link>
            </nav>
            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded"
              >
                <img
                  src="/tmdb-logo.svg"
                  alt="TMDB — The Movie Database"
                  width={273}
                  height={36}
                  className="h-3.5 w-auto"
                />
              </a>
              <p>Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.</p>
            </div>
          </div>
        </footer>
        <ScrollRestoration />
      </div>
    </MotionConfig>
  )
}
