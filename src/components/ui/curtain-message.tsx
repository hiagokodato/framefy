import type { ReactNode } from 'react'

type CurtainMessageProps = {
  title: string
  description: string
  children: ReactNode
}

export function CurtainMessage({ title, description, children }: CurtainMessageProps) {
  return (
    <section className="dark curtain curtain-top flex min-h-[70vh] flex-1 items-center text-fg">
      <div className="container-page py-20 text-center">
        <h1 className="display mx-auto max-w-3xl text-5xl sm:text-7xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-lg text-pretty text-lg text-fg/85">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </section>
  )
}
