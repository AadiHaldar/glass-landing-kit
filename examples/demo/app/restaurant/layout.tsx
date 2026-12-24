import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans } from 'next/font/google';
import './restaurant.css';

const display = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--r-display' });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--r-body' });

export const metadata: Metadata = {
  title: 'Cinder & Salt: a wood-fire kitchen (demo)',
  description: 'A restaurant landing page built with the Glass Landing Kit. The restaurant is made up.',
};

export default function RestaurantLayout({ children }: { children: React.ReactNode }) {
  return <div className={`r ${display.variable} ${body.variable}`}>{children}</div>;
}
