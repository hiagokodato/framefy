const SKELETON_COUNT = 4

export function SuggestionSkeletons() {
  return (
    <ul className="p-2" aria-label="Carregando sugestões">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index} className="flex animate-pulse items-center gap-3 p-2">
          <div className="h-16 w-11 rounded bg-fg/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 rounded bg-fg/10" />
            <div className="h-3 w-1/3 rounded bg-fg/10" />
          </div>
        </li>
      ))}
    </ul>
  )
}
