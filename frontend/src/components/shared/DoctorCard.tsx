import Link from 'next/link';
import { Award, Phone, Star, ArrowRight } from 'lucide-react';
import { Doctor } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/utils/format';
import { Skeleton } from '@/components/ui/skeleton';

interface DoctorCardProps {
  doctor: Doctor;
  showBookButton?: boolean;
}

export function DoctorCard({ doctor, showBookButton = true }: DoctorCardProps) {
  const name = doctor.user?.fullName || 'Unknown Doctor';
  const rating = 4.5 + Math.random() * 0.5; // Simulated rating

  return (
    <Card className="group hover:shadow-card-hover transition-all duration-300 overflow-hidden">
      <CardContent className="p-0">
        {/* Top colored band */}
        <div className="h-3 bg-gradient-to-r from-primary to-sky-500" />
        <div className="p-6">
          {/* Avatar + Name */}
          <div className="flex items-start gap-4 mb-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarImage src={doctor.image} alt={name} />
              <AvatarFallback className="text-lg font-bold">{getInitials(name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{name}</h3>
              <p className="text-sm text-primary font-medium truncate">{doctor.specialization}</p>
              {doctor.department && (
                <Badge variant="muted" className="mt-1 text-xs">{doctor.department.name}</Badge>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-2.5">
              <Award className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Experience</p>
                <p className="text-sm font-semibold">{doctor.experience} yrs</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-2.5">
              <Star className="h-4 w-4 text-yellow-500 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Rating</p>
                <p className="text-sm font-semibold">{rating.toFixed(1)}/5</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" asChild>
              <Link href={`/doctors/${doctor.id}`}>
                View Profile
              </Link>
            </Button>
            {showBookButton && (
              <Button size="sm" className="flex-1" asChild>
                <Link href={`/book?doctorId=${doctor.id}`}>
                  Book
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DoctorCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <Skeleton className="h-3 w-full" />
        <div className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <Skeleton className="h-16 w-16 rounded-full shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-3 w-24 mb-2" />
              <Skeleton className="h-5 w-20" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 flex-1" />
            <Skeleton className="h-8 flex-1" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
