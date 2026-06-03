import { Star, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/utils/format';

const testimonials = [
  {
    name: 'Emily Richardson',
    role: 'Patient since 2023',
    rating: 5,
    text: 'The booking experience was seamless and the doctors are incredibly professional. I got an appointment with a cardiologist within hours. Truly world-class care.',
  },
  {
    name: 'Michael Thompson',
    role: 'Regular Patient',
    rating: 5,
    text: 'MediCare has transformed how I manage my health. The patient portal is easy to use, appointment reminders are helpful, and the doctors genuinely care.',
  },
  {
    name: 'Sophia Martinez',
    role: 'Patient since 2022',
    rating: 5,
    text: 'Exceptional service from start to finish. The neurology team here is outstanding. I recommend MediCare to everyone in my family and social circle.',
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Star className="h-4 w-4 fill-current" />
            Patient Testimonials
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">What Our Patients Say</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Real stories from patients who found the care they needed
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <Card key={t.name} className="hover:shadow-card-hover transition-shadow duration-300">
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-primary/20 mb-4" />
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground leading-relaxed mb-6 text-sm">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="text-sm">{getInitials(t.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
