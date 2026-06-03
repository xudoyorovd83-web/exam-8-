import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CTASection() {
  return (
    <section className="py-20 gradient-hero relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <h2 className="text-4xl font-bold mb-4">Ready to Take Control of Your Health?</h2>
        <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
          Join thousands of patients who trust MediCare for their healthcare needs. Book your first appointment today.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button size="xl" className="bg-white text-primary hover:bg-blue-50" asChild>
            <Link href="/register">
              Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="xl" variant="outline" className="border-white/40 text-white hover:bg-white/10">
            <Phone className="mr-2 h-5 w-5" />
            Call +1 (555) 010-0000
          </Button>
        </div>
      </div>
    </section>
  );
}
