import { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'd1g2wt7i6zf4jl.cloudfront.net',
      },
      {
        protocol: 'https',
        hostname: 'wg-blog-website.s3.ap-southeast-1.amazonaws.com',
      },
    ],
  },
}

const withNextIntl = createNextIntlPlugin()
export default withNextIntl(nextConfig)
