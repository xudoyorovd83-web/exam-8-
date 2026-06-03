import type { Metadata } from 'next';
import { HeroSection } from '@/components/sections/HeroSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { DepartmentsSectionHome } from '@/components/sections/DepartmentsSectionHome';
import { DoctorsSectionHome } from '@/components/sections/DoctorsSectionHome';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { FAQSection } from '@/components/sections/FAQSection';
import { CTASection } from '@/components/sections/CTASection';

export const metadata: Metadata = {
  title: 'MediCare Hospital — World-Class Healthcare',
  description: 'Book appointments with top doctors, manage your health records, and access premium healthcare services.',
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <DepartmentsSectionHome />
      <DoctorsSectionHome />
      <TestimonialsSection />
      <FAQSection />
      <CTASection />
    </>
  );
}
