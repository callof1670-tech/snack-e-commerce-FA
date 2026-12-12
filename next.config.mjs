// هاست وردپرس از روی WC_API_URL خونده می‌شه تا عکس‌های محصولات اجازه‌ی بهینه‌سازی بگیرن
const wp = process.env.WC_API_URL ? new URL(process.env.WC_API_URL) : null
const isLocalWP = !wp || ['localhost', '127.0.0.1'].includes(wp.hostname)

const wpPatterns = wp
  ? [
      {
        protocol: wp.protocol.replace(':', ''),
        hostname: wp.hostname,
        port: wp.port,
        pathname: '/**',
      },
    ]
  : []

const localPatterns = isLocalWP
  ? [
      { protocol: 'http', hostname: 'localhost', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/**' },
    ]
  : []

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [...wpPatterns, ...localPatterns],
    // تا وقتی وردپرس روی سیستم خودته (localhost) لازمه؛ با آدرس واقعی اینترنتی خودکار خاموش می‌شه
    dangerouslyAllowLocalIP: isLocalWP,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
}

export default nextConfig
