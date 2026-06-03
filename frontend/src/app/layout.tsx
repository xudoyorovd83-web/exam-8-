import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/providers/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'MediCare Hospital', template: '%s | MediCare Hospital' },
  description: 'World-class healthcare at your fingertips. Book appointments, manage your health, and connect with top doctors.',
  keywords: ['hospital', 'healthcare', 'doctors', 'appointments', 'medical'],
  authors: [{ name: 'MediCare Hospital' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'MediCare Hospital',
    title: 'MediCare Hospital',
    description: 'World-class healthcare at your fingertips',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
