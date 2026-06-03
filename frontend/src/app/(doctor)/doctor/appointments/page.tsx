'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Appointment, AppointmentStatus } from '@/types';
import { appointmentsService } from '@/services/appointments.service';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { DataTable } from '@/components/shared/DataTable';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatAppointmentDate } from '@/utils/format';
import { APPOINTMENT_STATUS_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function DoctorAppointmentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['doctor-appts-list', page, statusFilter],
    queryFn: () => appointmentsService.getAll({
      page,
      limit: 10,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
    }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsService.update(id, { status }),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['doctor-appts-list'] });
    },
    onError: () => toast.error('Failed to update status'),
  });

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (a: Appointment) => (
        <div>
          <p className="font-medium text-sm">{a.patient?.user?.fullName || '—'}</p>
          <p className="text-xs text-muted-foreground">{a.patient?.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (a: Appointment) => <span className="text-sm">{formatAppointmentDate(a.appointmentDate)}</span>,
    },
    {
      key: 'notes',
      header: 'Notes',
      render: (a: Appointment) => (
        <span className="text-sm text-muted-foreground max-w-xs truncate block">
          {a.notes || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a: Appointment) => <AppointmentStatusBadge status={a.status} />,
    },
    {
      key: 'actions',
      header: 'Update Status',
      render: (a: Appointment) => (
        a.status === 'COMPLETED' || a.status === 'CANCELLED' ? (
          <span className="text-xs text-muted-foreground">Final</span>
        ) : (
          <Select
            defaultValue={a.status}
            onValueChange={(v) => updateMutation.mutate({ id: a.id, status: v as AppointmentStatus })}
          >
            <SelectTrigger className="w-36 h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">My Appointments</h1>
        <p className="text-muted-foreground text-sm">View and update your patient appointments</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v as any); setPage(1); }}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            keyField="id"
            loading={isLoading}
            emptyMessage="No appointments found"
            pagination={data?.meta ? {
              page,
              totalPages: data.meta.totalPages,
              total: data.meta.total,
              limit: 10,
              onPageChange: setPage,
            } : undefined}
          />
        </CardContent>
      </Card>
    </div>
  );
}
