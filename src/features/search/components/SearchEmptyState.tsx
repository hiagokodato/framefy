type SearchEmptyStateProps = {
  title: string
  description: string
}

export function SearchEmptyState({ title, description }: SearchEmptyStateProps) {
  return (
    <div className="max-w-xl py-6">
      <h3 className="display text-3xl">{title}</h3>
      <p className="mt-2 text-pretty text-muted">{description}</p>
    </div>
  )
}
