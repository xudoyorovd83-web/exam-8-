'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Filter } from 'lucide-react';
import { appointmentsService } from '@/services/appointments.service';
import { AppointmentStatus, Appointment } from '@/types';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatAppointmentDate } from '@/utils/format';
import { APPOINTMENT_STATUS_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function PatientAppointmentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [cancelId, setCancelId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['my-appointments', page, statusFilter],
    queryFn: () => appointmentsService.getAll({
      page,
      limit: 10,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
    }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => appointmentsService.update(id, { status: 'CANCELLED' }),
    onSuccess: () => {
      toast.success('Appointment cancelled');
      queryClient.invalidateQueries({ queryKey: ['my-appointments'] });
      setCancelId(null);
    },
    onError: () => toast.error('Failed to cancel appointment'),
  });

  const appointments = data?.data ?? [];
  const meta = data?.meta;

  const columns = [
    {
      key: 'doctor',
      header: 'Doctor',
      render: (appt: Appointment) => (
        <div>
          <p className="font-medium text-sm">{appt.doctor?.user?.fullName || '—'}</p>
          <p className="text-xs text-muted-foreground">{appt.doctor?.department?.name}</p>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (appt: Appointment) => <span className="text-sm">{appt.doctor?.specialization || '—'}</span>,
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (appt: Appointment) => (
        <span className="text-sm">{formatAppointmentDate(appt.appointmentDate)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (appt: Appointment) => <AppointmentStatusBadge status={appt.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (appt: Appointment) => (
        <div className="flex gap-2">
          {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive text-xs h-7"
              onClick={() => setCancelId(appt.id)}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Appointments</h1>
          <p className="text-muted-foreground text-sm">Manage your appointment history</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Filter Appointments</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v as any); setPage(1); }}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={appointments}
        keyField="id"
        loading={isLoading}
        emptyMessage="No appointments found"
        pagination={meta ? {
          page,
          totalPages: meta.totalPages,
          total: meta.total,
          limit: 10,
          onPageChange: setPage,
        } : undefined}
      />

      {/* Cancel Dialog */}
      <Dialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Are you sure you want to cancel this appointment? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelId(null)}>Keep Appointment</Button>
            <Button
              variant="destructive"
              onClick={() => cancelId && cancelMutation.mutate(cancelId)}
              loading={cancelMutation.isPending}
            >
              Cancel Appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
