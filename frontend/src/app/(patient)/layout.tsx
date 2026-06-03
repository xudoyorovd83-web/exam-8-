'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/providers/AuthProvider';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
    if (!isLoading && user && user.role !== 'PATIENT') {
      router.push(user.role === 'ADMIN' ? '/admin' : '/doctor/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) return <LoadingSpinner fullPage />;
  if (!user || user.role !== 'PATIENT') return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar role="PATIENT" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
