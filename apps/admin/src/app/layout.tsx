import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { getShop } from "@/lib/data"
import { ThemeProvider } from "@workspace/ui/components/theme-provider"
import "@workspace/ui/globals.css"

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
})

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShop()
  return { title: shop.name, description: shop.tagline }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
