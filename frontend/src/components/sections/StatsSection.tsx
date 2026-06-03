'use client';

import { useEffect, useRef, useState } from 'react';
import { Stethoscope, Users, Building2, CheckCircle } from 'lucide-react';

const stats = [
  { icon: Stethoscope, value: 500, suffix: '+', label: 'Specialist Doctors', color: 'text-blue-600' },
  { icon: Users, value: 50000, suffix: '+', label: 'Patients Served', color: 'text-green-600' },
  { icon: Building2, value: 25, suffix: '+', label: 'Departments', color: 'text-purple-600' },
  { icon: CheckCircle, value: 98, suffix: '%', label: 'Satisfaction Rate', color: 'text-orange-600' },
];

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);

  return count;
}

function StatItem({ stat, animate }: { stat: typeof stats[0]; animate: boolean }) {
  const count = useCountUp(stat.value, 2000, animate);
  const Icon = stat.icon;

  return (
    <div className="text-center group">
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 bg-white dark:bg-card rounded-2xl shadow-card flex items-center justify-center group-hover:shadow-card-hover transition-shadow">
          <Icon className={`h-8 w-8 ${stat.color}`} />
        </div>
      </div>
      <div className="text-4xl font-bold text-foreground mb-1">
        {count.toLocaleString()}{stat.suffix}
      </div>
      <p className="text-muted-foreground font-medium">{stat.label}</p>
    </div>
  );
}

export function StatsSection() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Numbers That Speak for Themselves
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Trusted by patients and healthcare professionals across the country
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <StatItem key={stat.label} stat={stat} animate={visible} />
          ))}
        </div>
      </div>
    </section>
  );
}
