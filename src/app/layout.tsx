import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import { ThemeProvider } from '@/components/theme-provider';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Mayoor C N | Engineering & Web Development Portfolio',
    template: '%s | Mayoor C N',
  },
  description:
    'Portfolio of Mayoor C N — Electronics and Communication Engineering student at St Aloysius School of Engineering, Mangaluru. Projects, technical skills, verified certifications, and resume.',
  keywords: [
    'Mayoor C N',
    'Portfolio',
    'Electronics and Communication Engineering',
    'Web Developer',
    'St Aloysius School of Engineering',
    'Mangaluru',
    'Python',
    'Java',
    'Next.js',
  ],
  authors: [{ name: 'Mayoor C N' }],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Mayoor C N Portfolio',
    title: 'Mayoor C N | Engineering & Web Development Portfolio',
    description:
      'Electronics and Communication Engineering student with skills in web development, AI tools, and business.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mayoor C N | Portfolio',
    description:
      'ECE Student, Web Developer & AI Tools Enthusiast — Projects, Certifications & Resume.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('mayoor-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'dark');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#FAF9F6] text-zinc-900 antialiased transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
