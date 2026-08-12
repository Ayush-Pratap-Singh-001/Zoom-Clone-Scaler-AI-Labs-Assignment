import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Zoom Clone — Modern Video Conferencing',
  description: 'Replicate Zoom-like core meeting workflows with instant meeting creation, joining by Meeting ID, scheduled meetings, and host controls.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-zoom-darkBg text-gray-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
