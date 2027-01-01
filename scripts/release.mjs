import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const bump = process.argv[2]

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function run(command, args, options = {}) {
  return execFileSync(command, args, { cwd: root, encoding: 'utf8', stdio: options.stdio || 'pipe', shell: process.platform === 'win32' }).trim()
}

function fail(message) {
  console.error(message)
  process.exit(1)
}

if (!['patch', 'minor', 'major'].includes(bump)) {
  fail('Usage: npm run release -- patch|minor|major')
}

const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
if (branch !== 'main') fail('Releases must be created from the main branch.')

const dirty = run('git', ['status', '--porcelain'])
if (dirty) fail('Commit or stash local changes before releasing.')

run('git', ['fetch', 'origin', 'main', '--tags'])
const local = run('git', ['rev-parse', 'HEAD'])
const remote = run('git', ['rev-parse', 'origin/main'])
if (local !== remote) fail('Push or pull main so it matches origin/main before releasing.')

run(npmCmd, ['test'], { stdio: 'inherit' })

const versionFile = JSON.parse(await readFile(new URL('../version.json', import.meta.url), 'utf8'))
const pkgFile = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const [major, minor, patch] = versionFile.version.split('.').map(Number)
const next = bump === 'major' ? [major + 1, 0, 0] : bump === 'minor' ? [major, minor + 1, 0] : [major, minor, patch + 1]
const version = next.join('.')
const versionCode = Number(versionFile.versionCode) + 1

await writeFile(new URL('../version.json', import.meta.url), `${JSON.stringify({ version, versionCode }, null, 2)}\n`)
pkgFile.version = version
await writeFile(new URL('../package.json', import.meta.url), `${JSON.stringify(pkgFile, null, 2)}\n`)
await writeFile(new URL('../version.js', import.meta.url), `window.NOOR_VERSION={name:${JSON.stringify(version)},code:${versionCode}}\n`)

run('git', ['add', 'version.json', 'package.json', 'version.js'])
run('git', ['commit', '-m', `Release Noor ${version}`])
run('git', ['tag', '-a', `v${version}`, '-m', `Noor ${version}`])
run('git', ['push', 'origin', 'main'])
run('git', ['push', 'origin', `v${version}`])

console.log(`Released v${version} (${versionCode}). GitHub Actions will publish the signed APK.`)
