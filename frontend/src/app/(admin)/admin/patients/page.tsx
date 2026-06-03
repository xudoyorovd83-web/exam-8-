'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Search, Eye } from 'lucide-react';
import { patientsService } from '@/services/patients.service';
import { Patient } from '@/types';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatDate, formatAge, getInitials } from '@/utils/format';
import toast from 'react-hot-toast';

export default function AdminPatientsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewPatient, setViewPatient] = useState<Patient | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-patients', page],
    queryFn: () => patientsService.getAll({ page, limit: 10 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => patientsService.delete(id),
    onSuccess: () => {
      toast.success('Patient deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-patients'] });
      setDeleteId(null);
    },
    onError: () => toast.error('Failed to delete patient'),
  });

  const columns = [
    {
      key: 'name',
      header: 'Patient',
      render: (p: Patient) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{getInitials(p.user?.fullName || '')}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-sm">{p.user?.fullName}</p>
            <p className="text-xs text-muted-foreground">{p.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'gender',
      header: 'Gender',
      render: (p: Patient) => <Badge variant="muted">{p.gender}</Badge>,
    },
    {
      key: 'age',
      header: 'Age',
      render: (p: Patient) => <span className="text-sm">{formatAge(p.birthDate)}</span>,
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (p: Patient) => <span className="text-sm text-muted-foreground">{p.phone}</span>,
    },
    {
      key: 'joined',
      header: 'Joined',
      render: (p: Patient) => <span className="text-sm text-muted-foreground">{formatDate(p.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p: Patient) => (
        <div className="flex gap-1.5">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setViewPatient(p)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(p.id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Patients Management</h1>
        <p className="text-muted-foreground text-sm">View and manage patient records</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            keyField="id"
            loading={isLoading}
            emptyMessage="No patients found"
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

      {/* View Patient */}
      <Dialog open={!!viewPatient} onOpenChange={() => setViewPatient(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Patient Details</DialogTitle></DialogHeader>
          {viewPatient && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="text-lg">{getInitials(viewPatient.user?.fullName || '')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{viewPatient.user?.fullName}</p>
                  <p className="text-muted-foreground text-sm">{viewPatient.user?.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Gender', viewPatient.gender],
                  ['Phone', viewPatient.phone],
                  ['Date of Birth', viewPatient.birthDate ? formatDate(viewPatient.birthDate) : '—'],
                  ['Age', viewPatient.birthDate ? formatAge(viewPatient.birthDate) : '—'],
                  ['Address', viewPatient.address || 'Not provided'],
                  ['Member since', formatDate(viewPatient.createdAt)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-muted-foreground text-xs">{label}</p>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Patient</DialogTitle></DialogHeader>
          <p className="text-muted-foreground text-sm">This will permanently delete the patient and their account. This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
