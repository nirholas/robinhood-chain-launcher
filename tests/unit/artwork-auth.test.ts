import { afterEach, describe, expect, it, vi } from 'vitest'
import { generate3dLogo } from '../../src/concept/artwork.js'

const signInRequired = {
  error: 'sign_in_required',
  message: 'Sign in to make a 3D model. A three.ws account is free.',
  sign_in_url: '/login',
  api_keys_url: '/dashboard/api-keys',
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('3D logo generation auth', () => {
  it('sends THREE_WS_API_KEY as a bearer token on the forge request', async () => {
    vi.stubEnv('THREE_WS_API_KEY', 'test-key-123')
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
      new Response(JSON.stringify({ status: 'done', job_id: null, glb_url: 'https://example.invalid/logo.glb' }), {
        status: 200,
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const out = await generate3dLogo('a coin')
    expect(out.glbUrl).toBe('https://example.invalid/logo.glb')
    const headers = new Headers(fetchMock.mock.calls[0]![1].headers)
    expect(headers.get('authorization')).toBe('Bearer test-key-123')
  })

  it('tells the operator how to fix a sign-in-required answer', async () => {
    vi.stubEnv('THREE_WS_API_KEY', '')
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(signInRequired), { status: 401 })))
    await expect(generate3dLogo('a coin')).rejects.toThrow(/THREE_WS_API_KEY.*logoUri|logoUri.*THREE_WS_API_KEY/s)
  })
})
