import { AppointmentStatus } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, XCircle, CheckCheck } from 'lucide-react';

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
  size?: 'sm' | 'default';
}

const statusConfig = {
  PENDING: { label: 'Pending', variant: 'warning' as const, icon: Clock },
  CONFIRMED: { label: 'Confirmed', variant: 'info' as const, icon: CheckCircle },
  COMPLETED: { label: 'Completed', variant: 'success' as const, icon: CheckCheck },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' as const, icon: XCircle },
};

export function AppointmentStatusBadge({ status, size = 'default' }: AppointmentStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
      <Icon className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      {config.label}
    </Badge>
  );
}
