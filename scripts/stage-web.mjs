import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const www = join(root, 'www')
const android = process.argv.includes('--android')
const runtimeFiles = [
  'index.html',
  'app.js',
  'styles.css',
  'fonts.css',
  'noor-data.js',
  'storage.js',
  'version.js',
  'sanctuary.svg',
  'night-prayer.svg',
  'beads.svg',
  'book.svg'
]
const fontFiles = [
  'dm-sans-400.ttf',
  'dm-sans-500.ttf',
  'dm-sans-600.ttf',
  'dm-sans-700.ttf',
  'hind-siliguri-400.ttf',
  'hind-siliguri-500.ttf',
  'hind-siliguri-600.ttf',
  'hind-siliguri-700.ttf',
  'OFL-DMSans.txt',
  'OFL-HindSiliguri.txt'
]

async function copyFile(from, to) {
  await mkdir(dirname(to), { recursive: true })
  await cp(from, to)
}

const version = JSON.parse(await readFile(join(root, 'version.json'), 'utf8'))
await writeFile(join(root, 'version.js'), `window.NOOR_VERSION={name:${JSON.stringify(version.version)},code:${Number(version.versionCode)}}\n`)

await rm(www, { recursive: true, force: true })
await mkdir(www, { recursive: true })
for (const file of runtimeFiles) await copyFile(join(root, file), join(www, file))
for (const file of fontFiles) await copyFile(join(root, 'fonts', file), join(www, 'fonts', file))

console.log(`Staged ${android ? 'Android' : 'web'} assets in www/`)
