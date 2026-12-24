import {
  Bookmark,
  Compass,
  Dices,
  Heart,
  Home,
  Sparkles,
  Ticket,
  type LucideIcon,
} from 'lucide-react'

type NavLinkItem = {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV_LINKS: NavLinkItem[] = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/explore', label: 'Explorar', icon: Compass },
  { to: '/mood', label: 'Humor', icon: Sparkles },
  { to: '/roulette', label: 'Roleta', icon: Dices },
  { to: '/watchlist', label: 'Minha lista', icon: Bookmark },
  { to: '/diary', label: 'Diário', icon: Ticket },
  { to: '/favorites', label: 'Favoritos', icon: Heart },
]
