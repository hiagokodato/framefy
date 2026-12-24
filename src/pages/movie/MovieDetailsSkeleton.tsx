export function MovieDetailsSkeleton() {
  return (
    <div className="dark screen -mt-16 flex min-h-[min(88svh,46rem)] items-end bg-bg">
      <div className="container-page flex animate-pulse items-end gap-10 pb-10 lg:pb-14">
        <div className="hidden aspect-[2/3] w-60 shrink-0 rounded-md bg-fg/10 lg:block" />
        <div className="w-full max-w-2xl space-y-4">
          <div className="h-16 w-4/5 rounded-md bg-fg/10" />
          <div className="h-5 w-3/5 rounded bg-fg/10" />
          <div className="h-5 w-full rounded bg-fg/10" />
          <div className="h-5 w-full rounded bg-fg/10" />
          <div className="h-12 w-72 rounded-md bg-fg/10" />
        </div>
      </div>
    </div>
  )
}
