import { AnimatePresence, motion } from 'framer-motion'
import { DatabaseBackup, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'

import { NAV_LINKS } from '@/components/navigation/navLinks'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type MobileNavDrawerProps = {
  open: boolean
  onClose: () => void
}

export function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Fechar menu"
            className="fixed inset-0 z-50 bg-black/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="fixed right-0 top-0 z-50 h-dvh w-[82%] max-w-xs overflow-y-auto bg-bg px-6 py-3"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <div className="flex justify-end">
              <Button
                ref={closeButtonRef}
                size="icon"
                variant="ghost"
                aria-label="Fechar"
                onClick={onClose}
              >
                <X className="size-5" />
              </Button>
            </div>

            <nav aria-label="Principal" className="mt-4 flex flex-col">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'display flex items-center gap-4 rounded-md py-3.5 text-3xl transition-colors',
                      isActive ? 'text-fg' : 'text-muted hover:text-fg',
                    )
                  }
                >
                  <Icon className="size-6" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 border-t border-border pt-4">
              <NavLink
                to="/data"
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md py-2.5 text-lg font-medium transition-colors',
                    isActive ? 'text-fg' : 'text-muted hover:text-fg',
                  )
                }
              >
                <DatabaseBackup className="size-5" />
                Seus dados
              </NavLink>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
