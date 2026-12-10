import { describe, it, expect, vi, afterEach } from 'vitest'
import { randomSalt } from '../../src/rails/noxa.js'

describe('NOXA default launch salt', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('is 32 bytes of hex', () => {
    expect(randomSalt()).toMatch(/^0x[0-9a-f]{64}$/)
  })

  it('does not repeat for the same symbol across many calls', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 1000; i++) seen.add(randomSalt())
    expect(seen.size).toBe(1000)
  })

  it('does not come from the clock or Math.random', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_700_000_000_000)
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    expect(randomSalt()).not.toBe(randomSalt())
  })
})
