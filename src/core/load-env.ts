import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseEnv } from 'node:util'

/**
 * Copy the keys of a `.env` file in the working directory into `process.env`.
 * A variable that is already set in the real environment always wins, so
 * `LIVE=0 hood-launch ...` and `docker run --env-file` behave as before.
 * Returns the keys it set. A missing file is not an error.
 */
export function loadDotEnv(
  path = resolve(process.cwd(), '.env'),
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  if (!existsSync(path)) return []
  const set: string[] = []
  for (const [key, value] of Object.entries(parseEnv(readFileSync(path, 'utf8')))) {
    if (env[key] === undefined) {
      env[key] = value
      set.push(key)
    }
  }
  return set
}

loadDotEnv()
