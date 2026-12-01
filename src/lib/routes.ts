import { CONTACT, PRICING } from '../content'

export const SITE_URL = (import.meta.env?.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://distrofusion.com'
export const SITE_NAME = 'DistroFusion'

export interface RouteMeta {
  path: string
  title: string
  description: string
  /** redirect-only pages are kept out of the sitemap (never noindex) */
  inSitemap?: boolean
  /** the 404 page declares no canonical */
  noCanonical?: boolean
  jsonLd?: object[]
}

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  email: CONTACT.email,
  telephone: CONTACT.phone,
}
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL }

// Descriptions are assembled strictly from existing on-site copy.
export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'DistroFusion | Wholesale + Shopify Inventory Software for Small Distributors',
    description:
      'Simplify your distribution and grow your business. Manage inventory, purchasing, wholesale orders, Shopify sales, warehouse operations, deliveries and payments in one platform built for small and growing distributors.',
    jsonLd: [org, website],
  },
  {
    path: '/product',
    title: 'Product | DistroFusion',
    description:
      'A complete operating platform for modern distributors: inventory, purchasing, sales, warehouse, delivery, AR, reporting, and integrations in one system.',
  },
  {
    path: '/solutions',
    title: 'Solutions | DistroFusion',
    description:
      'Solutions for every operations team: small, food, grocery, importer, multi-warehouse and Shopify distributors, plus B2B sales, warehouse and delivery teams.',
  },
  {
    path: '/solutions/food-distributors',
    title: 'Food Distributor Software | DistroFusion',
    description:
      'Inventory and distribution software built for food wholesalers. Manage expiry dates, track lots, and ensure compliance without the overhead of enterprise ERPs.',
  },
  {
    path: '/features',
    title: 'Features | DistroFusion',
    description:
      'Inventory, batch tracking, purchasing, wholesale sales, warehouse, delivery, finance, and reporting — all in one platform built for distributors.',
  },
  {
    path: '/pricing',
    title: 'Pricing | DistroFusion',
    description:
      'Simple, transparent pricing for distribution businesses of every size. Start free, scale as you grow.',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: PRICING.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  },
  {
    path: '/about',
    title: 'About | DistroFusion',
    description:
      'DistroFusion was created to solve real operational problems faced by small and mid-sized distributors using spreadsheets and disconnected systems.',
  },
  {
    path: '/contact',
    title: 'Contact Us | DistroFusion',
    description: "Contact our team. We're here to answer any questions about DistroFusion, from sales and product support to partnerships.",
  },
  {
    path: '/book-demo',
    title: 'Book a Demo | DistroFusion',
    description:
      'Book a personalized tour with one of our distribution experts — a 30-minute live walkthrough, usually within 48 hours.',
  },
  {
    path: '/start-free-trial',
    title: 'Start Free Trial | DistroFusion',
    description: 'Set up your DistroFusion workspace in a few easy steps.',
    inSitemap: false,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | DistroFusion',
    description: 'The DistroFusion Privacy Policy: what we collect, how we use it, and your rights.',
  },
  {
    path: '/terms',
    title: 'Terms of Service | DistroFusion',
    description: 'The DistroFusion Terms of Service for business-to-business distribution management software.',
  },
]

export const NOT_FOUND_META: RouteMeta = {
  path: '/404',
  title: '404 Page Not Found | DistroFusion',
  description: 'This page could not be found. Return to the DistroFusion homepage.',
  noCanonical: true,
}

export function metaFor(pathname: string): RouteMeta {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return ROUTES.find((r) => r.path === clean) ?? NOT_FOUND_META
}

export const canonical = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`
