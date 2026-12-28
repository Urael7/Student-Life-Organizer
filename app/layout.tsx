import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AppDataProvider } from './components/AppDataProvider'
import { FeedbackProvider } from './components/FeedbackProvider'
import { ThemeProvider } from './components/ThemeProvider'
import { UserProvider } from './components/UserProvider'
import { SITE_DESCRIPTION, SITE_NAME, siteUrl, THEME_SCRIPT } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME}: your semester in one place`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: 'website', siteName: SITE_NAME, url: '/' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#151e1a' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script sets data-theme before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <UserProvider>
            <AppDataProvider>
              <FeedbackProvider>{children}</FeedbackProvider>
            </AppDataProvider>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
