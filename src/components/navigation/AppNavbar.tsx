import { ChevronLeft, Menu, Search } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'

import { NAV_LINKS } from '@/components/navigation/navLinks'
import { ThemeMenu } from '@/components/navigation/ThemeMenu'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { LogoMark } from '@/components/ui/logo-mark'
import { lacksSystemBackButton } from '@/features/pwa/lib/platform'
import { SearchAutocomplete } from '@/features/search/components/SearchAutocomplete'
import { useGoBack } from '@/hooks/useGoBack'
import { useIsScrolled } from '@/hooks/useIsScrolled'
import { cn } from '@/lib/utils'

type AppNavbarProps = {
  onOpenMobileNav: () => void
}

export function AppNavbar({ onOpenMobileNav }: AppNavbarProps) {
  const isScrolled = useIsScrolled()
  const goBack = useGoBack()
  const { pathname } = useLocation()
  const hasBackButton = pathname !== '/' && lacksSystemBackButton()

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b text-fg transition-colors duration-300',
        isScrolled ? 'border-border bg-bg/95 backdrop-blur' : 'navbar-top border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center gap-4 lg:gap-5 xl:gap-8">
        {hasBackButton ? (
          <Button
            variant="ghost"
            onClick={goBack}
            className="-ml-2 gap-1 pl-1 pr-2 text-base text-fg"
          >
            <ChevronLeft className="size-6" />
            Voltar
          </Button>
        ) : null}
        <Link to="/" className="flex items-center gap-2.5 rounded-md">
          <LogoMark className="size-8" />
          <span className={cn('display text-[1.75rem]', hasBackButton && 'sr-only')}>Framefy</span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-md px-3 py-2 text-[15px] font-medium transition-colors',
                  isActive
                    ? 'frame frame-on text-fg [--frame-gap:0px] [--frame-size:8px]'
                    : 'text-fg/75 hover:text-fg',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1">
          <SearchAutocomplete className="mr-2 hidden max-w-72 flex-1 md:block" />
          <Link
            to="/search"
            aria-label="Buscar filmes"
            className={cn(buttonVariants({ size: 'icon', variant: 'ghost' }), 'md:hidden')}
          >
            <Search className="size-5" />
          </Link>
          <ThemeMenu />
          <Button
            className="lg:hidden"
            size="icon"
            variant="ghost"
            aria-label="Abrir menu"
            onClick={onOpenMobileNav}
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
