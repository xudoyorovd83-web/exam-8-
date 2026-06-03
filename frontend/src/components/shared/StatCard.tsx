import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'sky';
  loading?: boolean;
}

const colorMap = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-950/30', icon: 'bg-blue-600', text: 'text-blue-600', trend: 'text-blue-600' },
  green: { bg: 'bg-green-50 dark:bg-green-950/30', icon: 'bg-green-600', text: 'text-green-600', trend: 'text-green-600' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-950/30', icon: 'bg-purple-600', text: 'text-purple-600', trend: 'text-purple-600' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-950/30', icon: 'bg-orange-500', text: 'text-orange-500', trend: 'text-orange-500' },
  red: { bg: 'bg-red-50 dark:bg-red-950/30', icon: 'bg-red-600', text: 'text-red-600', trend: 'text-red-600' },
  sky: { bg: 'bg-sky-50 dark:bg-sky-950/30', icon: 'bg-sky-500', text: 'text-sky-500', trend: 'text-sky-500' },
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'blue', loading }: StatCardProps) {
  const colors = colorMap[color];

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-12 w-12 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-card-hover transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
            {trend && (
              <div className={cn('flex items-center gap-1 mt-2 text-xs font-medium', trend.value >= 0 ? 'text-green-600' : 'text-red-600')}>
                <span>{trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
                <span className="text-muted-foreground font-normal">{trend.label}</span>
              </div>
            )}
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', colors.bg)}>
            <Icon className={cn('h-6 w-6', colors.text)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
