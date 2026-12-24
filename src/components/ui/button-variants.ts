import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-[15px] font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-fg/10 text-fg hover:bg-fg/20',
        primary: 'bg-primary text-white hover:bg-primary/85',
        inverted: 'bg-fg text-bg hover:bg-fg/85',
        ghost: 'text-fg/80 hover:bg-fg/10 hover:text-fg',
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)
