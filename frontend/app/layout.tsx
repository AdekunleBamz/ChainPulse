import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ChainPulse - Real-Time Blockchain Activity Tracker',
  description: 'Live on Stacks Mainnet. Send pulses, earn points, climb the leaderboard — powered by Hiro Chainhooks.',
  keywords: ['Stacks', 'Blockchain', 'Chainhooks', 'DeFi', 'Web3', 'Mainnet'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-background text-foreground antialiased`}>
        <div className="relative min-height-screen overflow-hidden">
          {/* Ambient Background Elements */}
          <div className="fixed inset-0 z-[-1] pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-pulse-cyan/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-pulse-purple/10 blur-[120px]" />
          </div>

          <main className="relative z-10 transition-all duration-500">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
