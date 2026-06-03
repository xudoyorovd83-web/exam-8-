'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CheckCheck, Clock, PlusCircle, ArrowRight } from 'lucide-react';
import { appointmentsService } from '@/services/appointments.service';
import { useAuth } from '@/providers/AuthProvider';
import { StatCard } from '@/components/shared/StatCard';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatAppointmentDate, getInitials } from '@/utils/format';

export default function PatientDashboardPage() {
  const { user } = useAuth();

  const { data: allAppts, isLoading } = useQuery({
    queryKey: ['patient-appointments'],
    queryFn: () => appointmentsService.getAll({ limit: 100 }),
  });

  const appointments = allAppts?.data ?? [];
  const upcoming = appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
  const completed = appointments.filter((a) => a.status === 'COMPLETED');
  const recent = appointments.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good morning, {user?.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Here&apos;s your health overview</p>
        </div>
        <Button asChild>
          <Link href="/book">
            <PlusCircle className="mr-2 h-4 w-4" />
            Book Appointment
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Upcoming" value={upcoming.length} icon={Calendar} color="blue" loading={isLoading} subtitle="Scheduled appointments" />
        <StatCard title="Total Appointments" value={appointments.length} icon={Clock} color="purple" loading={isLoading} subtitle="All time" />
        <StatCard title="Completed" value={completed.length} icon={CheckCheck} color="green" loading={isLoading} subtitle="Successful consultations" />
      </div>

      {/* Recent Appointments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-lg">Recent Appointments</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/appointments">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No appointments yet"
              description="Book your first appointment with one of our specialists"
              action={{ label: 'Book Now', onClick: () => {} }}
            />
          ) : (
            <div className="space-y-3">
              {recent.map((appt) => (
                <div key={appt.id} className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarFallback className="text-xs">
                      {getInitials(appt.doctor?.user?.fullName || 'Dr')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{appt.doctor?.user?.fullName || 'Doctor'}</p>
                    <p className="text-xs text-muted-foreground">{appt.doctor?.department?.name} • {appt.doctor?.specialization}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground mb-1">{formatAppointmentDate(appt.appointmentDate)}</p>
                    <AppointmentStatusBadge status={appt.status} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="hover:shadow-card-hover transition-shadow cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <PlusCircle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold">Book Appointment</p>
              <p className="text-sm text-muted-foreground">Schedule with a specialist</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card className="hover:shadow-card-hover transition-shadow cursor-pointer">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="font-semibold">Appointment History</p>
              <p className="text-sm text-muted-foreground">View all your visits</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
