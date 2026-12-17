import type { Metadata } from 'next';
import '@fontsource/noto-nastaliq-urdu/400.css';
import '@fontsource/noto-nastaliq-urdu/700.css';
import '@/app/styles/globals.css';

export const metadata: Metadata = {
  title: 'FinePrint',
  description: 'Understand the fine print in contracts. Not legal advice.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
