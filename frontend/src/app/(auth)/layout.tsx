import Link from 'next/link';
import { HeartPulse } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: Form */}
      <div className="flex flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 w-fit">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">
              Medi<span className="text-primary">Care</span>
            </span>
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          {children}
        </div>
      </div>

      {/* Right: Brand panel */}
      <div className="hidden lg:flex gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        </div>
        <div className="relative flex flex-col justify-center px-12 text-white">
          <div className="mb-8">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
              <HeartPulse className="w-9 h-9" />
            </div>
            <h2 className="text-4xl font-bold leading-tight mb-4">
              Your Health,
              <br />
              Our Priority
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed">
              Join MediCare and experience healthcare that puts you first. Book appointments, access records, and connect with world-class specialists.
            </p>
          </div>
          <div className="space-y-4">
            {[
              '500+ Specialist Doctors',
              'Instant appointment booking',
              'Secure medical records',
              '24/7 patient support',
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-xs">✓</span>
                </div>
                <span className="text-blue-100">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
