// oxlint-disable-next-line import/no-relative-parent-imports -- Shared class merging lives in the app's library directory.
import { cn } from '../../lib/utils.ts'

export const Skeleton = ({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element => (
  <div data-slot='skeleton' className={cn('animate-pulse rounded-md bg-accent', className)} {...props} />
)
