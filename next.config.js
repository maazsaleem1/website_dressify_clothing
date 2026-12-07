/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    return [
      // Old Multikart URLs indexed by Google → home / correct pages
      {
        source: "/page/account/contact",
        destination: "/",
        permanent: true,
      },
      {
        source: "/page/account/cart",
        destination: "/cart",
        permanent: true,
      },
      {
        source: "/page/account/checkout",
        destination: "/checkout",
        permanent: true,
      },
      {
        source: "/page/account/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/page/:path*",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
