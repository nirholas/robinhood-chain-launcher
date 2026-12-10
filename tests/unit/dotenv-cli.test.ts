import { describe, it, expect } from 'vitest'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const repo = resolve(__dirname, '../..')
const tsxCli = join(repo, 'node_modules/tsx/dist/cli.mjs')

/** Run the CLI in `cwd`, return the first stdout line that starts with `network=`, then stop the child. */
function firstStatusLine(cwd: string, env: NodeJS.ProcessEnv): Promise<string> {
  return new Promise((resolveLine, reject) => {
    const child = spawn(
      process.execPath,
      [tsxCli, join(repo, 'bin/hood-launch.ts'), 'preflight', '--config', join(cwd, 'coin.json')],
      { cwd, env },
    )
    let out = ''
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error(`no status line within 30s, output so far: ${out}`))
    }, 30_000)
    child.stdout.on('data', (chunk: Buffer) => {
      out += chunk.toString('utf8')
      const line = out.split('\n').find((l) => l.startsWith('network='))
      if (line) {
        clearTimeout(timer)
        child.kill()
        resolveLine(line)
      }
    })
    child.on('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })
  })
}

describe('.env loading in the CLI', () => {
  it('reads ROBINHOOD_CHAIN_NETWORK from a .env in the working directory', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'hood-launcher-env-'))
    try {
      writeFileSync(join(dir, '.env'), 'ROBINHOOD_CHAIN_NETWORK=mainnet\n')
      writeFileSync(
        join(dir, 'coin.json'),
        JSON.stringify({ name: 'Env Probe', symbol: 'ENVP', rail: 'noxa' }),
      )
      const env: NodeJS.ProcessEnv = { ...process.env }
      delete env.ROBINHOOD_CHAIN_NETWORK
      delete env.LIVE
      const line = await firstStatusLine(dir, env)
      expect(line).toContain('network=mainnet')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }, 40_000)

  it('lets a real environment variable win over .env', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'hood-launcher-env-'))
    try {
      writeFileSync(join(dir, '.env'), 'ROBINHOOD_CHAIN_NETWORK=mainnet\n')
      writeFileSync(
        join(dir, 'coin.json'),
        JSON.stringify({ name: 'Env Probe', symbol: 'ENVP', rail: 'noxa' }),
      )
      const env: NodeJS.ProcessEnv = { ...process.env, ROBINHOOD_CHAIN_NETWORK: 'testnet' }
      delete env.LIVE
      const line = await firstStatusLine(dir, env)
      expect(line).toContain('network=testnet')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }, 40_000)
})
