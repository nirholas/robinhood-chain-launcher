import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const pkg = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8')) as {
  sideEffects: boolean | string[]
}

describe('package.json sideEffects', () => {
  it('keeps the .env loader, or the bundler drops its bare import from the bins', () => {
    expect(Array.isArray(pkg.sideEffects)).toBe(true)
    expect(pkg.sideEffects).toContain('./src/core/load-env.ts')
  })
})
