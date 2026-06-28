import type { Metadata } from "next"
import { Poppins } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"


import "./globals.css"
import Navbar from "./components/Navbar"
import { ClerkProvider } from "@clerk/nextjs"
import {
  dark,
} from "@clerk/themes"
import {
  defaultDescription,
  defaultOpenGraph,
  seoKeywords,
  siteName,
  siteUrl,
} from "./seo"

const poppins = Poppins({
  subsets: ["latin"],
  weight: [
    "400",
    "500",
    "600",
    "700",
  ],
  variable: "--font-poppins",
})

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: siteName,
  title: {
    default: "Rainfall | AI Documentation Workspace",
    template: "%s | Rainfall",
  },
  description: defaultDescription,
  keywords: seoKeywords,
  authors: [{ name: "Rainfall" }],
  creator: "Rainfall",
  publisher: "Rainfall",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...defaultOpenGraph,
    title: "Rainfall | AI Documentation Workspace",
    description: defaultDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rainfall | AI Documentation Workspace",
    description: defaultDescription,
    images: ["/Logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider
     appearance={{
  theme: dark,
  
}}
    >
    <html
      lang="en"
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className={`${poppins.className} min-h-full`}>
        <Navbar />
        {children}
        <Analytics />
        <Toaster richColors position="top-right" />
      </body>
    </html>
    </ClerkProvider>
  )
}
