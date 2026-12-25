const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "files.smartpowerdeals.nl",
        pathname: "/medusa-files/**",
      },
    ],
  },
}

module.exports = nextConfig
