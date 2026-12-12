import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Vazirmatn } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { CartProvider } from '@/components/cart'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

const vazirmatn = Vazirmatn({
  subsets: ['arabic'],
  variable: '--font-vazir',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'خوش‌مزه — تنقلات و نوشیدنی‌هایی که فرق دارن',
    template: '%s | خوش‌مزه',
  },
  description:
    'تنقلات و نوشیدنی‌های باحال و رنگارنگ، سریع درِ خونه. نوشابه، چیپس، کیک، کوکی، آبنبات و نوشیدنی انرژی‌زا که عاشقش می‌شی.',
  applicationName: 'خوش‌مزه',
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    siteName: 'خوش‌مزه',
    title: 'خوش‌مزه — تنقلات و نوشیدنی‌هایی که فرق دارن',
    description:
      'تنقلات و نوشیدنی‌های باحال و رنگارنگ، سریع درِ خونه. نوشابه، چیپس، کیک، کوکی، آبنبات و نوشیدنی انرژی‌زا که عاشقش می‌شی.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'خوش‌مزه — تنقلات و نوشیدنی‌هایی که فرق دارن',
    description:
      'تنقلات و نوشیدنی‌های باحال و رنگارنگ، سریع درِ خونه. نوشابه، چیپس، کیک، کوکی، آبنبات و نوشیدنی انرژی‌زا که عاشقش می‌شی.',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fdf7ee',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          <CartProvider>
            <SiteHeader />
            <div className="pt-24">{children}</div>
            <SiteFooter />
          </CartProvider>
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </ThemeProvider>
      </body>
    </html>
  )
}