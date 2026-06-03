'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import { doctorsService } from '@/services/doctors.service';
import { departmentsService } from '@/services/departments.service';
import { DoctorCard, DoctorCardSkeleton } from '@/components/shared/DoctorCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export default function DoctorsPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['doctors-public', page, search],
    queryFn: () => doctorsService.getAll({ page, limit: 9, search: search || undefined }),
    staleTime: 30000,
  });

  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => departmentsService.getAll({ limit: 50 }),
  });

  const doctors = data?.data?.filter((d) => !deptFilter || d.departmentId === deptFilter) ?? [];
  const meta = data?.meta;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-3">Our Medical Specialists</h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Find and book appointments with our team of board-certified doctors
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, specialization..."
              className="pl-10"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select value={deptFilter} onValueChange={(v) => setDeptFilter(v === 'ALL' ? '' : v)}>
            <SelectTrigger className="w-full sm:w-52">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Departments</SelectItem>
              {depts?.data?.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <DoctorCardSkeleton key={i} />)}
          </div>
        ) : doctors.length === 0 ? (
          <EmptyState
            title="No doctors found"
            description="Try adjusting your search filters"
            action={{ label: 'Clear Filters', onClick: () => { setSearch(''); setDeptFilter(''); } }}
          />
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
            </div>

            {meta && meta.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <Button variant="outline" onClick={() => setPage(p => p - 1)} disabled={page === 1}>Previous</Button>
                <span className="px-4 py-2 text-sm text-muted-foreground">Page {page} of {meta.totalPages}</span>
                <Button variant="outline" onClick={() => setPage(p => p + 1)} disabled={page === meta.totalPages}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
