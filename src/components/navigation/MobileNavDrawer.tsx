import { DatabaseBackup, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { NAV_LINKS } from '@/components/navigation/navLinks'
import { Button } from '@/components/ui/button'
import { useModalDialog } from '@/hooks/useModalDialog'
import { cn } from '@/lib/utils'

export function MobileNavDrawer({ onClose }: { onClose: () => void }) {
  const dialogRef = useModalDialog()
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu de navegação"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-[82%] max-w-xs overflow-y-auto overscroll-contain bg-bg text-fg duration-300 animate-in slide-in-from-right backdrop:bg-black/60"
    >
      <div className="min-h-full px-6 py-3">
        <div className="flex justify-end">
          <Button size="icon" variant="ghost" aria-label="Fechar" onClick={close}>
            <X className="size-5" />
          </Button>
        </div>

        <nav aria-label="Principal" className="mt-4 flex flex-col">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={close}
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
            onClick={close}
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
      </div>
    </dialog>
  )
}
