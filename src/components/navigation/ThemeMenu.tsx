import { Check, MonitorSmartphone, MoonStar, Sun, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { useThemeMode } from '@/hooks/useThemeMode'
import { useThemeStore } from '@/stores/themeStore'
import type { ThemePreference } from '@/utils/theme'

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: MoonStar },
  { value: 'system', label: 'Sistema', icon: MonitorSmartphone },
]

export function ThemeMenu() {
  const mode = useThemeMode()
  const preference = useThemeStore((state) => state.preference)
  const setPreference = useThemeStore((state) => state.setPreference)
  const [isOpen, setIsOpen] = useState(false)
  const menuId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const choose = (value: ThemePreference) => {
    setPreference(value)
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
    >
      <Button
        ref={triggerRef}
        size="icon"
        variant="ghost"
        aria-label="Escolher tema"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        {mode === 'dark' ? <MoonStar className="size-5" /> : <Sun className="size-5" />}
      </Button>

      {isOpen ? (
        <ul
          id={menuId}
          aria-label="Tema"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-44 rounded-md border border-border bg-bg p-1.5 shadow-xl shadow-black/30 duration-150 animate-in fade-in slide-in-from-top-1"
        >
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const isSelected = preference === value

            return (
              <li key={value}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => choose(value)}
                  className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-[15px] font-medium text-fg/80 transition-colors hover:bg-fg/10 hover:text-fg aria-pressed:text-fg"
                >
                  <Icon className="size-4" />
                  {label}
                  {isSelected ? <Check className="ml-auto size-4 text-accent" /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
