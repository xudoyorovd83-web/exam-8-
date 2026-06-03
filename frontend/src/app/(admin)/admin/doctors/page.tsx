'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search, Stethoscope } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doctorsService, CreateDoctorData } from '@/services/doctors.service';
import { departmentsService } from '@/services/departments.service';
import { Doctor } from '@/types';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getInitials } from '@/utils/format';
import toast from 'react-hot-toast';

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  departmentId: z.string().uuid(),
  specialization: z.string().min(2),
  experience: z.coerce.number().min(0).max(60),
  phone: z.string().min(7),
});

type FormValues = z.infer<typeof schema>;

export default function AdminDoctorsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-doctors', page, search],
    queryFn: () => doctorsService.getAll({ page, limit: 10, search: search || undefined }),
  });

  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => departmentsService.getAll({ limit: 50 }),
  });

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateDoctorData) => doctorsService.create(data),
    onSuccess: () => {
      toast.success('Doctor created successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      setIsModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to create doctor'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => doctorsService.delete(id),
    onSuccess: () => {
      toast.success('Doctor deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-doctors'] });
      setDeleteId(null);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to delete doctor'),
  });

  const columns = [
    {
      key: 'name',
      header: 'Doctor',
      render: (d: Doctor) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{getInitials(d.user?.fullName || '')}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-sm">{d.user?.fullName}</p>
            <p className="text-xs text-muted-foreground">{d.user?.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (d: Doctor) => <span className="text-sm text-primary font-medium">{d.specialization}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      render: (d: Doctor) => <Badge variant="muted">{d.department?.name || '—'}</Badge>,
    },
    {
      key: 'experience',
      header: 'Experience',
      render: (d: Doctor) => <span className="text-sm">{d.experience} yrs</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (d: Doctor) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(d.id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Doctors Management</h1>
          <p className="text-muted-foreground text-sm">Add, manage, and remove doctors</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Doctor
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search doctors..." className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={data?.data ?? []}
            keyField="id"
            loading={isLoading}
            emptyMessage="No doctors found"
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

      {/* Create Doctor Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Doctor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
            {[
              { id: 'fullName', label: 'Full Name', placeholder: 'Dr. John Smith' },
              { id: 'email', label: 'Email', placeholder: 'dr.smith@hospital.com', type: 'email' },
              { id: 'password', label: 'Password', placeholder: '••••••••', type: 'password' },
              { id: 'specialization', label: 'Specialization', placeholder: 'Interventional Cardiology' },
              { id: 'phone', label: 'Phone', placeholder: '+1-555-0101' },
            ].map(({ id, label, placeholder, type }) => (
              <div key={id} className="space-y-1">
                <Label htmlFor={id}>{label}</Label>
                <Input id={id} type={type || 'text'} placeholder={placeholder} error={!!(errors as any)[id]} {...register(id as any)} />
                {(errors as any)[id] && <p className="text-xs text-destructive">{(errors as any)[id]?.message}</p>}
              </div>
            ))}
            <div className="space-y-1">
              <Label>Department</Label>
              <Select onValueChange={(v) => setValue('departmentId', v)}>
                <SelectTrigger error={!!errors.departmentId}><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {depts?.data?.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="experience">Years of Experience</Label>
              <Input id="experience" type="number" min={0} max={60} placeholder="10" error={!!errors.experience} {...register('experience')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending}>Create Doctor</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Doctor</DialogTitle></DialogHeader>
          <p className="text-muted-foreground text-sm">This will permanently delete the doctor and their user account. This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} loading={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
