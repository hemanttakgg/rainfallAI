import type { Metadata } from "next"
import { Poppins } from "next/font/google"
import Script from "next/script";
import { Toaster } from "sonner"


import "./globals.css"
import Navbar from "./components/Navbar"
import { ClerkProvider } from "@clerk/nextjs"
import {
  dark,
} from "@clerk/themes"

const poppins = Poppins({
  subsets: ["latin"],
  weight: [
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
  ],
  variable: "--font-poppins",
})

export const metadata: Metadata = {
  title: "Rainfall Docs",
  description: "AI-powered documentation workspace for engineering teams",
  icons: {
    icon: "/Logo.png",
    apple: "/Logo.png",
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
        <Script
    src="https://checkout.razorpay.com/v1/checkout.js"
    strategy="lazyOnload"
  />
        <Navbar />
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
    </ClerkProvider>
  )
}
