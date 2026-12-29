import { LOGO_CORNERS, LOGO_PLAY, LOGO_SIZE } from '@/components/ui/logo-paths'

type LogoMarkProps = {
  className?: string
}

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d={LOGO_CORNERS} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
      <path d={LOGO_PLAY} className="fill-primary" />
    </svg>
  )
}
