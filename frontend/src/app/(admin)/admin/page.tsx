'use client';

import { useQuery } from '@tanstack/react-query';
import { Users, Stethoscope, Building2, Calendar, Clock, CheckCheck, TrendingUp } from 'lucide-react';
import { appointmentsService } from '@/services/appointments.service';
import { StatCard } from '@/components/shared/StatCard';
import { AppointmentStatusBadge } from '@/components/shared/AppointmentStatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatAppointmentDate } from '@/utils/format';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const CHART_COLORS = ['#2563eb', '#22c55e', '#f59e0b', '#ef4444'];

const monthlyData = [
  { month: 'Jan', appointments: 65 }, { month: 'Feb', appointments: 82 },
  { month: 'Mar', appointments: 91 }, { month: 'Apr', appointments: 75 },
  { month: 'May', appointments: 108 }, { month: 'Jun', appointments: 125 },
];

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => appointmentsService.getStatistics(),
  });

  const { data: recentAppts, isLoading: apptLoading } = useQuery({
    queryKey: ['recent-appointments'],
    queryFn: () => appointmentsService.getAll({ limit: 5 }),
  });

  const pieData = stats
    ? Object.entries(stats.appointmentsByStatus).map(([key, value]) => ({ name: key, value }))
    : [];

  const recent = recentAppts?.data ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm">Hospital overview and management</p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Doctors" value={stats?.totalDoctors ?? 0} icon={Stethoscope} color="blue" loading={isLoading} trend={{ value: 8, label: 'this month' }} />
        <StatCard title="Total Patients" value={stats?.totalPatients ?? 0} icon={Users} color="green" loading={isLoading} trend={{ value: 12, label: 'this month' }} />
        <StatCard title="Departments" value={stats?.totalDepartments ?? 0} icon={Building2} color="purple" loading={isLoading} />
        <StatCard title="Total Appointments" value={stats?.totalAppointments ?? 0} icon={Calendar} color="orange" loading={isLoading} trend={{ value: 5, label: 'this month' }} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Monthly Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Bar dataKey="appointments" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Appointments by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[220px]" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard title="Upcoming" value={stats?.upcomingAppointments ?? 0} icon={Clock} color="sky" loading={isLoading} subtitle="Pending + confirmed" />
        <StatCard title="Completed" value={stats?.appointmentsByStatus?.COMPLETED ?? 0} icon={CheckCheck} color="green" loading={isLoading} />
        <StatCard title="Cancelled" value={stats?.appointmentsByStatus?.CANCELLED ?? 0} icon={Calendar} color="red" loading={isLoading} />
      </div>

      {/* Recent Appointments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {apptLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((appt) => (
                <div key={appt.id} className="flex items-center gap-4 p-3 rounded-lg border border-border">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm">{appt.patient?.user?.fullName}</p>
                      <span className="text-muted-foreground text-xs">→</span>
                      <p className="text-sm text-primary">{appt.doctor?.user?.fullName}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{formatAppointmentDate(appt.appointmentDate)}</p>
                  </div>
                  <AppointmentStatusBadge status={appt.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
