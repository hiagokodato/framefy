import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description: string
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div>
        <h1 className="display text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-3 text-pretty text-muted">{description}</p>
      </div>
      {children}
    </header>
  )
}
