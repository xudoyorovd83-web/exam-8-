'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { doctorsService } from '@/services/doctors.service';
import { DoctorCard, DoctorCardSkeleton } from '@/components/shared/DoctorCard';
import { Button } from '@/components/ui/button';

export function DoctorsSectionHome() {
  const { data, isLoading } = useQuery({
    queryKey: ['doctors-home'],
    queryFn: () => doctorsService.getAll({ limit: 4 }),
  });

  const doctors = data?.data ?? [];

  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-3">
              Our Team
            </div>
            <h2 className="text-3xl font-bold text-foreground">Meet Our Specialists</h2>
            <p className="text-muted-foreground mt-2">Board-certified specialists dedicated to your well-being</p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex">
            <Link href="/doctors">
              All Doctors <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <DoctorCardSkeleton key={i} />)
            : doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
        </div>

        <div className="text-center mt-8 md:hidden">
          <Button asChild>
            <Link href="/doctors">View All Doctors</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
