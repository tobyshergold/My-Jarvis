import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Jarvis — Your Second Brain',
  description: 'Personal health, fitness, and life tracking dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050d1a] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
