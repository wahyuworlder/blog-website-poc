import { BASE_URL } from '@/config'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BASE_URL.replace(/\/$/, '')

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin', // dashboard admin
          '/_next', // internal Next.js
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
