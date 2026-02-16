import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

export function Card({ className, interactive = false, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-bg-raised border border-border-default rounded-lg p-4',
        interactive && 'cursor-pointer transition-colors duration-150 hover:bg-bg-hover hover:border-border-strong',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}