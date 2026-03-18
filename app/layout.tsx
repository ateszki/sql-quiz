import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SQL + Snowflake Quiz',
  description: 'Interactive SQL and Snowflake quiz presentation',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
