import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { Toaster } from "@workspace/ui/components/sonner"
import { ThemeProvider } from "@workspace/ui/components/theme-provider"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"

import { AccentStyle } from "@/components/appearance/accent-style"

import "@workspace/ui/globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  // Pages set `title: "Products"` to get "Products · Vendra Admin" in the tab.
  title: { default: "Vendra Admin", template: "%s · Vendra Admin" },
  description: "Manage your Vendra shop",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <AccentStyle />

        <ThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>

          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
