import type { Metadata } from 'next'
import './globals.css'

// Validate required environment variables
if (!process.env.GROQ_API_KEY) {
  throw new Error('Missing GROQ_API_KEY environment variable');
}
if (!process.env.TAVILY_API_KEY) {
  throw new Error('Missing TAVILY_API_KEY environment variable');
}

export const metadata: Metadata = {
  title: 'PadhAI — Your AI Study Partner',
  description: 'AI-powered learning platform for university students',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
