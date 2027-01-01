import { readFile } from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'

await import('../noor-data.js')
const data = globalThis.NoorData

test('seed database has the default amal list', () => {
  const seeded = data.seedDatabase()
  assert.equal(seeded.items.length, 3)
  assert.equal(seeded.items[0].name, 'Durood')
  assert.deepEqual(seeded.days, {})
})

test('legacy browser records migrate to schema 1', () => {
  const legacy = {
    days: { '2026-12-31': { p: [true, false], logs: { 0: [3, 4] } } },
    items: [{ name: 'Durood', goal: 1000, time: 2, tags: 'Durood' }]
  }
  const migrated = data.migrateRecord(legacy, 0)
  assert.equal(migrated.version, 1)
  assert.equal(migrated.data.items[0].name, 'Durood')
  assert.deepEqual(migrated.data.days['2026-12-31'].logs[0], [3, 4])
})

test('backup round-trip preserves records', () => {
  const original = data.seedDatabase()
  original.items[0].favorite = true
  original.days['2027-01-01'] = { p: [true, true, false, false, false], logs: { 0: [10] } }
  const backup = data.createBackup(original)
  const restored = data.validateBackup(JSON.parse(JSON.stringify(backup)))
  assert.equal(restored.data.items[0].favorite, true)
  assert.deepEqual(restored.data.days['2027-01-01'].logs[0], [10])
})

test('raw localStorage JSON can be imported', () => {
  const restored = data.validateBackupText(JSON.stringify({
    days: {},
    items: [{ name: 'Tasbih', goal: 33, time: 4 }]
  }))
  assert.equal(restored.data.items[0].name, 'Tasbih')
})

test('malformed imports are rejected', () => {
  assert.throws(() => data.validateBackupText('{'), /valid JSON/)
  assert.throws(() => data.validateBackup({ app: 'other', data: data.seedDatabase() }), /not a Noor backup/)
  assert.throws(() => data.validateBackup({ days: {}, items: [{ name: '', goal: 1, time: 0 }] }), /needs a name/)
  assert.throws(() => data.validateBackup({ days: {}, items: [{ name: 'X', goal: 0, time: 0 }] }), /invalid goal/)
  assert.throws(() => data.validateBackup({ app: 'noor', kind: 'backup', schemaVersion: 99, data: data.seedDatabase() }), /newer version/)
})

test('runtime files no longer depend on Google Fonts', async () => {
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8')
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  const fonts = await readFile(new URL('../fonts.css', import.meta.url), 'utf8')
  assert.equal(css.includes('fonts.googleapis.com'), false)
  assert.equal(html.includes('fonts.css'), true)
  assert.equal(fonts.includes('fonts/hind-siliguri-400.ttf'), true)
})
