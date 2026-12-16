import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'ProductOS — Digital Product Passport & PLM',
  description:
    'ProductOS helps manufacturers organize products, components, materials, suppliers and certifications, and publish digital product passports.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
