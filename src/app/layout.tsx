import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { PreferencesProvider } from "@/components/providers/preferences-provider"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "OMNIFY — One Platform. Endless Possibilities.",
    template: "%s · OMNIFY",
  },
  description:
    "OMNIFY reúne inteligencia artificial, creatividad, desarrollo, utilidades, productividad y aprendizaje en una sola plataforma.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-svh font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <PreferencesProvider>
            <TooltipProvider delay={200}>
              {children}
              <Toaster position="top-right" />
            </TooltipProvider>
          </PreferencesProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
