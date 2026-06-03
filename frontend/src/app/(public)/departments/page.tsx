'use client';

import { useQuery } from '@tanstack/react-query';
import { departmentsService } from '@/services/departments.service';
import { DepartmentCard } from '@/components/shared/DepartmentCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export default function DepartmentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['departments-page'],
    queryFn: () => departmentsService.getAll({ limit: 50 }),
  });

  const departments = data?.data ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="gradient-hero py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-3">Medical Departments</h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Comprehensive care across all medical specialties, staffed by world-class experts
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6">
                  <Skeleton className="h-14 w-14 rounded-2xl mb-4" />
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-24" />
                </CardContent></Card>
              ))
            : departments.map((dept) => <DepartmentCard key={dept.id} department={dept} />)
          }
        </div>
      </div>
    </div>
  );
}
