'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(5),
  message: z.string().min(20),
});

type FormValues = z.infer<typeof schema>;

const contactInfo = [
  { icon: MapPin, label: 'Address', value: '123 Medical Center Drive, Health City, HC 10001', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: Phone, label: 'Phone', value: '+1 (555) 010-0000', color: 'text-green-600', bg: 'bg-green-50' },
  { icon: Mail, label: 'Email', value: 'info@medicare.com', color: 'text-purple-600', bg: 'bg-purple-50' },
  { icon: Clock, label: 'Hours', value: 'Mon–Fri: 8am–8pm | Sat–Sun: 9am–5pm', color: 'text-orange-600', bg: 'bg-orange-50' },
];

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    await new Promise((r) => setTimeout(r, 1000));
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    reset();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="gradient-hero py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-blue-100 text-lg">We&apos;re here to help. Reach out anytime.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Form */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Send Us a Message</h2>
            <p className="text-muted-foreground mb-6">Fill out the form and our team will respond within 24 hours.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="Alice Johnson" error={!!errors.name} {...register('name')} />
                  {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="alice@example.com" error={!!errors.email} {...register('email')} />
                  {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="Appointment inquiry..." error={!!errors.subject} {...register('subject')} />
                {errors.subject && <p className="text-xs text-destructive">{errors.subject.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Tell us how we can help..." rows={5} error={!!errors.message} {...register('message')} />
                {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
              </div>
              <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                <Send className="mr-2 h-4 w-4" />
                Send Message
              </Button>
            </form>
          </div>

          {/* Info */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Get in Touch</h2>
            <p className="text-muted-foreground mb-6">We&apos;d love to hear from you. Here&apos;s how you can reach us.</p>
            <div className="space-y-4 mb-8">
              {contactInfo.map(({ icon: Icon, label, value, color, bg }) => (
                <Card key={label}>
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`w-10 h-10 ${bg} dark:bg-opacity-10 rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{label}</p>
                      <p className="text-muted-foreground text-sm">{value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Map placeholder */}
            <div className="rounded-xl overflow-hidden border border-border bg-muted h-48 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MapPin className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">123 Medical Center Drive</p>
                <p className="text-xs">Health City, HC 10001</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
