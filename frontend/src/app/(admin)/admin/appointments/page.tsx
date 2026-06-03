'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Appointment, AppointmentStatus } from '@/types';
import { appointmentsService } from '@/services/appointments.service';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { formatAppointmentDate } from '@/utils/format';
import { APPOINTMENT_STATUS_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function AdminAppointmentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [updateAppt, setUpdateAppt] = useState<Appointment | null>(null);
  const [newStatus, setNewStatus] = useState<AppointmentStatus | ''>('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-appointments', page, statusFilter],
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
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
      setUpdateAppt(null);
    },
    onError: () => toast.error('Failed to update status'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => appointmentsService.delete(id),
    onSuccess: () => {
      toast.success('Appointment deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] });
    },
    onError: () => toast.error('Failed to delete appointment'),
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
      key: 'doctor',
      header: 'Doctor',
      render: (a: Appointment) => (
        <div>
          <p className="font-medium text-sm">{a.doctor?.user?.fullName || '—'}</p>
          <p className="text-xs text-muted-foreground">{a.doctor?.specialization}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (a: Appointment) => <span className="text-sm">{formatAppointmentDate(a.appointmentDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (a: Appointment) => <AppointmentStatusBadge status={a.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (a: Appointment) => (
        <div className="flex gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7"
            onClick={() => { setUpdateAppt(a); setNewStatus(a.status); }}
          >
            Update
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 text-destructive hover:text-destructive"
            onClick={() => deleteMutation.mutate(a.id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Appointments Management</h1>
        <p className="text-muted-foreground text-sm">View and manage all appointments</p>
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

      {/* Update Status Dialog */}
      <Dialog open={!!updateAppt} onOpenChange={() => setUpdateAppt(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Appointment Status</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Patient: <span className="text-foreground font-medium">{updateAppt?.patient?.user?.fullName}</span></p>
              <p className="text-sm text-muted-foreground">Doctor: <span className="text-foreground font-medium">{updateAppt?.doctor?.user?.fullName}</span></p>
            </div>
            <div className="space-y-2">
              <Label>New Status</Label>
              <Select value={newStatus} onValueChange={(v) => setNewStatus(v as AppointmentStatus)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {APPOINTMENT_STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpdateAppt(null)}>Cancel</Button>
            <Button
              onClick={() => updateAppt && newStatus && updateMutation.mutate({ id: updateAppt.id, status: newStatus as AppointmentStatus })}
              loading={updateMutation.isPending}
              disabled={!newStatus}
            >
              Update Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
