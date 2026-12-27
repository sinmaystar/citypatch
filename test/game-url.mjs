// Simulations are bound to a specific QA server. Never guess another checkout's port.
export function gameURL() {
  if (!process.env.SG_URL) {
    throw new Error('Missing SG_URL. Run npm run simulate -- sg-<name> [args] to start a fresh local QA build.')
  }
  const url = new URL(process.env.SG_URL)
  if (!['127.0.0.1','localhost','[::1]'].includes(url.hostname) || url.protocol !== 'http:') {
    throw new Error('Simulation requires a local HTTP origin')
  }
  return url.href
}
