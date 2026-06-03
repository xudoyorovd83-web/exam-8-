import Link from 'next/link';
import { ArrowRight, Calendar, Stethoscope, Shield, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden gradient-hero min-h-[90vh] flex items-center">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/2 w-64 h-64 bg-sky-400/10 rounded-full blur-2xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="text-white">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm mb-6 border border-white/20">
              <Shield className="h-4 w-4" />
              <span>Trusted by 50,000+ patients worldwide</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
              World-Class
              <br />
              <span className="text-sky-300">Healthcare</span>
              <br />
              at Your Fingertips
            </h1>

            <p className="text-lg text-blue-100 leading-relaxed mb-8 max-w-xl">
              Connect with top specialists, book appointments instantly, and manage your health journey — all in one secure platform.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Button size="xl" className="bg-white text-primary hover:bg-blue-50 shadow-xl" asChild>
                <Link href="/register">
                  <Calendar className="mr-2 h-5 w-5" />
                  Book Appointment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" className="border-white/40 text-white hover:bg-white/10 backdrop-blur-sm" asChild>
                <Link href="/doctors">
                  <Stethoscope className="mr-2 h-5 w-5" />
                  Meet Our Doctors
                </Link>
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap gap-6">
              {[
                { icon: Stethoscope, text: '500+ Specialists' },
                { icon: Shield, text: 'HIPAA Compliant' },
                { icon: Clock, text: '24/7 Support' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-blue-100 text-sm">
                  <Icon className="h-4 w-4 text-sky-300" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Floating cards */}
          <div className="hidden lg:block relative">
            <div className="relative">
              {/* Main card */}
              <div className="glass-card rounded-2xl p-6 max-w-sm ml-auto">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">Next Appointment</p>
                    <p className="text-xs text-slate-500">Dr. Sarah Johnson</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Date</span>
                    <span className="font-medium text-slate-800">Tomorrow, 10:00 AM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Department</span>
                    <span className="font-medium text-slate-800">Cardiology</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Status</span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Confirmed</span>
                  </div>
                </div>
              </div>

              {/* Floating stat cards */}
              <div className="glass-card rounded-xl p-4 absolute -bottom-8 -left-12 flex items-center gap-3 animate-fade-in">
                <div className="w-9 h-9 bg-green-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-lg">✓</span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Completed Today</p>
                  <p className="font-bold text-slate-800">48 Consultations</p>
                </div>
              </div>

              <div className="glass-card rounded-xl p-4 absolute -top-6 -left-8 flex items-center gap-3 animate-fade-in">
                <div className="w-9 h-9 bg-yellow-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">⭐</span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Average Rating</p>
                  <p className="font-bold text-slate-800">4.9 / 5.0</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave bottom */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 80L1440 80L1440 40C1440 40 1080 0 720 0C360 0 0 40 0 40L0 80Z" fill="hsl(var(--background))" />
        </svg>
      </div>
    </section>
  );
}
