import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="text-sm font-medium text-text-secondary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'flex w-full h-8 px-3 bg-transparent border border-border-default rounded-md text-sm text-text-primary placeholder:text-text-tertiary transition-all duration-150',
            'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15',
            error && 'border-error focus:border-error focus:ring-error/15',
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs text-error">{error}</p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'