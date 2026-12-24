type LogoMarkProps = {
  className?: string
}

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M11 3H7a4 4 0 0 0-4 4v4M21 3h4a4 4 0 0 1 4 4v4M11 29H7a4 4 0 0 1-4-4v-4M21 29h4a4 4 0 0 0 4-4v-4"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d="M12.5 11v10a1 1 0 0 0 1.5.87l8.6-5a1 1 0 0 0 0-1.74l-8.6-5a1 1 0 0 0-1.5.87Z"
        className="fill-primary"
      />
    </svg>
  )
}
