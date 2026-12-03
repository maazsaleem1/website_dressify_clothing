/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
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
