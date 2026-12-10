import { createHash, timingSafeEqual } from 'node:crypto'

/**
 * Bearer-token check for the HTTP API. Both sides are hashed first so the
 * comparison is constant-time whatever the token length.
 */
export function isBearerAuthorized(authorization: string | undefined, token: string): boolean {
  if (!token || !authorization?.startsWith('Bearer ')) return false
  const presented = createHash('sha256').update(authorization.slice('Bearer '.length)).digest()
  const expected = createHash('sha256').update(token).digest()
  return timingSafeEqual(presented, expected)
}

export interface ListenPolicy {
  host: string
}

/**
 * Where the API listens and whether it may start. A server that can sign
 * launches with the operator's key must not answer unauthenticated requests,
 * so `LIVE=1` requires `HOOD_API_TOKEN`. Without a token the API only binds
 * to loopback unless `HOST` says otherwise.
 */
export function resolveListenPolicy(env: Record<string, string | undefined>, live: boolean): ListenPolicy {
  const token = env.HOOD_API_TOKEN ?? ''
  if (live && !token) {
    throw new Error(
      'HOOD_API_TOKEN is required when LIVE=1: the HTTP API can launch coins with the operator key, so it must authenticate callers',
    )
  }
  return { host: env.HOST || '127.0.0.1' }
}
