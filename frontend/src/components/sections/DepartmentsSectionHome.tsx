'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { departmentsService } from '@/services/departments.service';
import { DepartmentCard } from '@/components/shared/DepartmentCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export function DepartmentsSectionHome() {
  const { data, isLoading } = useQuery({
    queryKey: ['departments-home'],
    queryFn: () => departmentsService.getAll({ limit: 6 }),
  });

  const departments = data?.data ?? [];

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-3">
              Our Specialties
            </div>
            <h2 className="text-3xl font-bold text-foreground">Medical Departments</h2>
            <p className="text-muted-foreground mt-2">Comprehensive care across all medical specialties</p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex">
            <Link href="/departments">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-14 w-14 rounded-2xl mb-4" /><Skeleton className="h-5 w-32 mb-2" /><Skeleton className="h-4 w-full mb-1" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>
              ))
            : departments.map((dept) => (
                <DepartmentCard key={dept.id} department={dept} />
              ))}
        </div>

        <div className="text-center mt-8 md:hidden">
          <Button asChild>
            <Link href="/departments">View All Departments</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
