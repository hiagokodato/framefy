import type { LucideIcon } from 'lucide-react'
import { Link, type To } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'

const EXPLORE = { to: '/explore', label: 'Explorar filmes' }

type SavedMoviesEmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  action?: { to: To; label: string }
  buttonVariant?: 'primary' | 'inverted'
}

export function SavedMoviesEmptyState({
  icon: Icon,
  title,
  description,
  action = EXPLORE,
  buttonVariant = 'primary',
}: SavedMoviesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <div className="frame frame-on flex aspect-[2/3] w-28 items-center justify-center [--frame-gap:0px]">
        <Icon aria-hidden="true" className="size-9" strokeWidth={1.75} />
      </div>
      <h2 className="display mt-7 text-4xl">{title}</h2>
      <p className="mt-3 max-w-md text-pretty text-fg/80">{description}</p>
      <Link
        to={action.to}
        className={buttonVariants({ variant: buttonVariant, size: 'lg', className: 'mt-6' })}
      >
        {action.label}
      </Link>
    </div>
  )
}
