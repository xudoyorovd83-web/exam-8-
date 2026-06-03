'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'How do I book an appointment?',
    a: 'Simply register or log in to your account, select a department and doctor, choose a date and time slot, and confirm your appointment. You\'ll receive a confirmation instantly.',
  },
  {
    q: 'Can I cancel or reschedule my appointment?',
    a: 'Yes, you can cancel or request rescheduling up to 24 hours before your appointment through your patient dashboard. The doctor or admin will confirm the new time.',
  },
  {
    q: 'Are online consultations available?',
    a: 'Yes, many of our doctors offer teleconsultation. When booking, look for doctors with the "Online Available" badge and select the video consultation option.',
  },
  {
    q: 'How do I access my medical records?',
    a: 'All your appointment history, prescriptions, and notes are stored securely in your patient portal. Access them anytime from your dashboard under "My Appointments".',
  },
  {
    q: 'Is my data secure?',
    a: 'Absolutely. We use industry-standard encryption and are fully HIPAA compliant. Your medical information is never shared without your explicit consent.',
  },
  {
    q: 'What insurance plans do you accept?',
    a: 'We work with most major insurance providers. Please contact our billing department or check with your specific doctor about insurance compatibility before booking.',
  },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="py-20 bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">Frequently Asked Questions</h2>
          <p className="text-muted-foreground">Everything you need to know about our services</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="border border-border rounded-xl overflow-hidden transition-all duration-200"
            >
              <button
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-muted/50 transition-colors"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="font-medium text-foreground pr-4">{faq.q}</span>
                <div className={cn('shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors', open === i ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                  {open === i ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                </div>
              </button>
              {open === i && (
                <div className="px-6 pb-5">
                  <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
