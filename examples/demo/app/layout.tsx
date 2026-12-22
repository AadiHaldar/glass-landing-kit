import type { Metadata } from 'next';
import { JS_FLAG } from '@/components/glass-kit/motion';
import './globals.css';

export const metadata: Metadata = {
  title: 'Glass Landing Kit: demo',
  description: 'Every glass component and motion effect in the kit, on one page.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
