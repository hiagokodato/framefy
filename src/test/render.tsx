import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router-dom'
import { onTestFinished, vi } from 'vitest'

import { AppProviders } from '@/app/providers/AppProviders'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

export function render(element: ReactNode, initialEntries = ['/']) {
  return renderRoutes([{ path: '*', element }], initialEntries)
}

export async function renderRoutes(routes: RouteObject[], initialEntries: string[]) {
  const router = createMemoryRouter(routes, { initialEntries })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)

  onTestFinished(() => {
    act(() => root.unmount())
    container.remove()
  })

  await act(async () => {
    root.render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    )
  })

  return { container, router }
}

export function stubResizeObserver() {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
}

export async function advanceTime(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

export async function click(container: HTMLElement, buttonName: string) {
  const button = [...container.querySelectorAll('button')].find(
    (element) => (element.getAttribute('aria-label') ?? element.textContent) === buttonName,
  )
  if (!button) throw new Error(`There is no button named "${buttonName}"`)
  await act(async () => button.click())
}
