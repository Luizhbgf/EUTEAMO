import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import './globals.css'

const bodyFont = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const editorialFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-editorial',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Nossos dias — um diário só nosso',
  description: 'Um arquivo particular dos lugares, gestos e pequenos instantes que fizeram a nossa história.',
  applicationName: 'Nossos dias',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Nossos dias',
  },
  formatDetection: { telephone: false },
  icons: { apple: '/icons/icon-192.png' },
  manifest: '/manifest.webmanifest',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#171614',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${bodyFont.variable} ${editorialFont.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
