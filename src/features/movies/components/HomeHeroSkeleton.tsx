const THUMB_COUNT = 6

export function HomeHeroSkeleton() {
  return (
    <div className="dark screen -mt-16 bg-bg">
      <div className="container-page flex min-h-[min(92svh,50rem)] animate-pulse flex-col justify-end pb-6 pt-[calc(var(--picture)*0.78)] lg:pt-32">
        <div className="h-16 w-4/5 max-w-2xl rounded-md bg-fg/10 lg:h-24" />
        <div className="mt-5 h-5 w-56 rounded bg-fg/10" />
        <div className="mt-4 h-5 w-full max-w-xl rounded bg-fg/10" />
        <div className="mt-2 h-5 w-4/5 max-w-lg rounded bg-fg/10" />
        <div className="mt-6 h-12 w-72 max-w-full rounded-md bg-fg/10" />
        <div className="mt-[4.75rem] flex gap-5 overflow-hidden">
          {Array.from({ length: THUMB_COUNT }, (_, index) => (
            <div key={index} className="aspect-video w-32 shrink-0 rounded-md bg-fg/10 sm:w-40" />
          ))}
        </div>
      </div>
    </div>
  )
}
