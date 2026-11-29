import { cn } from '@/lib/utils'

type SkeletonBlockProps = {
  className?: string
  variant?: 'text' | 'rect' | 'circle'
  'aria-label'?: string
}

export function SkeletonBlock({
  className,
  variant = 'rect',
  'aria-label': ariaLabel = 'Loading',
}: SkeletonBlockProps) {
  return (
    <span
      className={cn('skeleton-block', `skeleton-block--${variant}`, className)}
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
    />
  )
}