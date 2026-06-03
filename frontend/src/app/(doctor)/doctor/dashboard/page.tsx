'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCheck, Clock, Users } from 'lucide-react';
import { appointmentsService } from '@/services/appointments.service';
import { Appointment } from '@/types';
import { useAuth } from '@/providers/AuthProvider';
import { StatCard } from '@/components/shared/StatCard';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatAppointmentDate, getInitials } from '@/utils/format';
import { APPOINTMENT_STATUS_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: () => appointmentsService.getAll({ limit: 100 }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      appointmentsService.update(id, { status: status as any }),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['doctor-appointments'] });
    },
    onError: () => toast.error('Failed to update'),
  });

  const appointments = data?.data ?? [];
  const today = new Date().toDateString();
  const todayAppts = appointments.filter((a) => new Date(a.appointmentDate).toDateString() === today);
  const upcoming = appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
  const completed = appointments.filter((a) => a.status === 'COMPLETED');
  const recent = appointments.slice(0, 8);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user?.fullName.split(' ').slice(0, 2).join(' ')} 👋</h1>
        <p className="text-muted-foreground text-sm">Here&apos;s your schedule overview</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Today's Patients" value={todayAppts.length} icon={Users} color="blue" loading={isLoading} />
        <StatCard title="Upcoming" value={upcoming.length} icon={Calendar} color="orange" loading={isLoading} subtitle="Pending + confirmed" />
        <StatCard title="Completed" value={completed.length} icon={CheckCheck} color="green" loading={isLoading} subtitle="Total consultations" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Recent Appointments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recent.map((appt) => (
              <div key={appt.id} className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="text-xs">{getInitials(appt.patient?.user?.fullName || 'P')}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{appt.patient?.user?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{formatAppointmentDate(appt.appointmentDate)}</p>
                  {appt.notes && <p className="text-xs text-muted-foreground italic truncate">Note: {appt.notes}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <AppointmentStatusBadge status={appt.status} size="sm" />
                  {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
                    <Select
                      defaultValue={appt.status}
                      onValueChange={(v) => updateMutation.mutate({ id: appt.id, status: v })}
                    >
                      <SelectTrigger className="w-32 h-7 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            ))}
            {recent.length === 0 && !isLoading && (
              <p className="text-center text-muted-foreground py-8 text-sm">No appointments yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
