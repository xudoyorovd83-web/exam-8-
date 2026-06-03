import { cn } from '@/lib/utils';
import { HeartPulse } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'default' | 'lg';
  className?: string;
  text?: string;
  fullPage?: boolean;
}

export function LoadingSpinner({ size = 'default', className, text, fullPage }: LoadingSpinnerProps) {
  const sizes = { sm: 'h-4 w-4', default: 'h-8 w-8', lg: 'h-12 w-12' };

  if (fullPage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/20 rounded-full animate-spin border-t-primary" />
            <HeartPulse className="absolute inset-0 m-auto w-7 h-7 text-primary" />
          </div>
          <p className="text-muted-foreground text-sm animate-pulse">{text || 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <div className={cn('border-2 border-primary/20 rounded-full animate-spin border-t-primary', sizes[size])} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}
