import { describe, it, expect } from 'vitest'
import { isBearerAuthorized, resolveListenPolicy } from '../../src/api/auth.js'

describe('API bearer auth', () => {
  it('accepts the exact token', () => {
    expect(isBearerAuthorized('Bearer s3cret-token', 's3cret-token')).toBe(true)
  })

  it('rejects a wrong token, a wrong scheme and a missing header', () => {
    expect(isBearerAuthorized('Bearer nope', 's3cret-token')).toBe(false)
    expect(isBearerAuthorized('Basic s3cret-token', 's3cret-token')).toBe(false)
    expect(isBearerAuthorized(undefined, 's3cret-token')).toBe(false)
  })

  it('rejects everything when no token is configured', () => {
    expect(isBearerAuthorized('Bearer ', '')).toBe(false)
    expect(isBearerAuthorized('Bearer anything', '')).toBe(false)
  })
})

describe('API listen policy', () => {
  it('refuses to start live without a token', () => {
    expect(() => resolveListenPolicy({}, true)).toThrow(/HOOD_API_TOKEN/)
  })

  it('starts live with a token', () => {
    expect(resolveListenPolicy({ HOOD_API_TOKEN: 't' }, true).host).toBe('127.0.0.1')
  })

  it('binds to loopback by default and honors HOST', () => {
    expect(resolveListenPolicy({}, false).host).toBe('127.0.0.1')
    expect(resolveListenPolicy({ HOST: '0.0.0.0' }, false).host).toBe('0.0.0.0')
  })
})
