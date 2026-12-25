export const getBaseURL = () => {
  return process.env.NEXT_PUBLIC_BASE_URL || "https://localhost:8000"
}

// Staging imports do not trigger the production cache invalidation webhook.
export const catalogCache = (): RequestCache =>
  new URL(getBaseURL()).hostname.endsWith(".sslip.io") ? "no-store" : "force-cache"
