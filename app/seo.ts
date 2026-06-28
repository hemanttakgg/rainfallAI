import type { Metadata } from "next"

function absoluteSiteUrl(value: string | undefined) {
  const fallback = "https://rainfall.dev"
  const url = value?.trim() || fallback

  return url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`
}

export const siteUrl = new URL(
  absoluteSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL),
)

export const siteName = "Rainfall"

export const defaultDescription =
  "Rainfall is an AI documentation workspace that turns GitHub source, pull requests, Zoho CRM metadata, files, and templates into grounded docs, diagrams, and answers."

export const seoKeywords = [
  "AI documentation generator",
  "technical documentation",
  "source-aware documentation",
  "GitHub documentation",
  "pull request handover",
  "Zoho CRM documentation",
  "system diagrams",
  "architecture documentation",
  "developer handover",
  "Rainfall",
]

export const defaultOpenGraph: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  locale: "en_US",
  siteName,
  images: [
    {
      url: "/Logo.png",
      width: 1254,
      height: 1254,
      alt: "Rainfall logo",
    },
  ],
}

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      ...defaultOpenGraph,
      title: `${title} | ${siteName}`,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteName}`,
      description,
      images: ["/Logo.png"],
    },
  }
}
