'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Check, ChevronRight, Calendar, Stethoscope, Building2, Clock } from 'lucide-react';
import { departmentsService } from '@/services/departments.service';
import { doctorsService } from '@/services/doctors.service';
import { appointmentsService } from '@/services/appointments.service';
import { Doctor, Department } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { getInitials, formatDate } from '@/utils/format';
import { TIME_SLOTS } from '@/lib/constants';
import toast from 'react-hot-toast';

const steps = [
  { id: 1, label: 'Department', icon: Building2 },
  { id: 2, label: 'Doctor', icon: Stethoscope },
  { id: 3, label: 'Date & Time', icon: Calendar },
  { id: 4, label: 'Confirm', icon: Check },
];

function BookPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');

  const { data: depts } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => departmentsService.getAll({ limit: 50 }),
  });

  const { data: doctorsData } = useQuery({
    queryKey: ['doctors-by-dept', selectedDept],
    queryFn: () => doctorsService.getAll({ limit: 50, search: '' }),
    enabled: step >= 2,
  });

  const doctors = doctorsData?.data?.filter((d) => !selectedDept || d.departmentId === selectedDept) ?? [];
  const departments = depts?.data ?? [];

  const bookMutation = useMutation({
    mutationFn: () => {
      if (!selectedDoctor || !selectedDate || !selectedTime) throw new Error('Missing data');
      const dt = new Date(`${selectedDate}T${selectedTime}:00`);
      return appointmentsService.create({ doctorId: selectedDoctor.id, appointmentDate: dt.toISOString(), notes });
    },
    onSuccess: () => {
      toast.success('Appointment booked successfully!');
      router.push('/appointments');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to book appointment');
    },
  });

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Book an Appointment</h1>
        <p className="text-muted-foreground text-sm mt-1">Choose your doctor and schedule a visit</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-between">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const done = step > s.id;
          const active = step === s.id;
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all',
                  done ? 'bg-primary border-primary text-primary-foreground' : active ? 'border-primary text-primary' : 'border-border text-muted-foreground',
                )}>
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <span className={cn('text-xs mt-1 hidden sm:block', active ? 'text-primary font-medium' : done ? 'text-foreground' : 'text-muted-foreground')}>
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={cn('flex-1 h-0.5 mx-2 transition-colors', step > s.id ? 'bg-primary' : 'bg-border')} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Department */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Select a Department</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {departments.map((dept) => (
              <Card
                key={dept.id}
                className={cn('cursor-pointer transition-all border-2', selectedDept === dept.id ? 'border-primary' : 'border-border hover:border-primary/50')}
                onClick={() => setSelectedDept(dept.id)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-lg">
                    {dept.name[0]}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{dept.name}</p>
                    <p className="text-xs text-muted-foreground">{dept._count?.doctors || 0} doctors</p>
                  </div>
                  {selectedDept === dept.id && <Check className="ml-auto h-4 w-4 text-primary" />}
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setStep(2)} disabled={!selectedDept}>
              Continue <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Doctor */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Choose a Doctor</h2>
          <div className="space-y-3">
            {doctors.map((doctor) => (
              <Card
                key={doctor.id}
                className={cn('cursor-pointer transition-all border-2', selectedDoctor?.id === doctor.id ? 'border-primary' : 'border-border hover:border-primary/50')}
                onClick={() => setSelectedDoctor(doctor)}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>{getInitials(doctor.user?.fullName || 'Dr')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{doctor.user?.fullName}</p>
                    <p className="text-sm text-primary">{doctor.specialization}</p>
                    <p className="text-xs text-muted-foreground">{doctor.experience} years experience</p>
                  </div>
                  {selectedDoctor?.id === doctor.id && <Check className="h-5 w-5 text-primary" />}
                </CardContent>
              </Card>
            ))}
            {doctors.length === 0 && <p className="text-center text-muted-foreground py-8">No doctors available in this department</p>}
          </div>
          <div className="flex justify-between mt-4">
            <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
            <Button onClick={() => setStep(3)} disabled={!selectedDoctor}>
              Continue <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Date & Time */}
      {step === 3 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Date & Time</h2>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Appointment Date</Label>
              <input
                type="date"
                min={minDateStr}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            {selectedDate && (
              <div className="space-y-2">
                <Label>Time Slot</Label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={cn(
                        'px-3 py-2 text-xs rounded-lg border font-medium transition-all',
                        selectedTime === slot ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50 hover:bg-primary/5',
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Notes <span className="text-muted-foreground font-normal">(Optional)</span></Label>
              <Textarea placeholder="Describe your symptoms or reason for visit..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
            </div>
          </div>
          <div className="flex justify-between mt-4">
            <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
            <Button onClick={() => setStep(4)} disabled={!selectedDate || !selectedTime}>
              Continue <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 4 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Confirm Your Appointment</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-border">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="text-lg">{getInitials(selectedDoctor?.user?.fullName || 'Dr')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{selectedDoctor?.user?.fullName}</p>
                  <p className="text-primary font-medium">{selectedDoctor?.specialization}</p>
                </div>
              </div>
              {[
                { label: 'Department', value: departments.find((d) => d.id === selectedDept)?.name },
                { label: 'Date', value: selectedDate ? formatDate(selectedDate) : '' },
                { label: 'Time', value: selectedTime },
                { label: 'Notes', value: notes || 'None provided' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-muted-foreground text-sm">{label}</span>
                  <span className="text-sm font-medium">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="flex justify-between mt-4">
            <Button variant="outline" onClick={() => setStep(3)}>Back</Button>
            <Button onClick={() => bookMutation.mutate()} loading={bookMutation.isPending}>
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense>
      <BookPageContent />
    </Suspense>
  );
}
