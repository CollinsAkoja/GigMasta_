import type { Metadata } from 'next';
import './globals.css';
import { AdminAuthGate } from '@/components/AdminAuthGate';

export const metadata: Metadata = {
  title: 'GIGMASTA Admin & Operations',
  description: 'Abuja MVP verification, moderation, bookings, payments, and audit console.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gm-black text-gm-text antialiased">
        <AdminAuthGate>{children}</AdminAuthGate>
      </body>
    </html>
  );
}
