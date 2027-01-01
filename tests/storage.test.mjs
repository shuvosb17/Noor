import test from 'node:test'
import assert from 'node:assert/strict'

await import('../noor-data.js')
await import('../storage.js')

function memoryStorage(initial = {}) {
  const store = { ...initial }
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null
    },
    setItem(key, value) {
      store[key] = String(value)
    },
    removeItem(key) {
      delete store[key]
    }
  }
}

test('browser storage seeds only a new database', async () => {
  globalThis.localStorage = memoryStorage()
  const first = await NoorStorage.load()
  assert.equal(first.seeded, true)
  assert.equal(first.data.items[0].name, 'Durood')
  first.data.items[0].name = 'Changed'
  await NoorStorage.save(first.data)
  const second = await NoorStorage.load()
  assert.equal(second.seeded, false)
  assert.equal(second.data.items[0].name, 'Changed')
})

test('browser storage does not seed after a read error', async () => {
  globalThis.localStorage = memoryStorage({ noor1: '{not-json' })
  await assert.rejects(() => NoorStorage.load(), /damaged/)
  assert.equal(globalThis.localStorage.getItem('noor1'), '{not-json')
})

test('browser replaceAll overwrites records after validation', async () => {
  globalThis.localStorage = memoryStorage()
  await NoorStorage.load()
  const next = await NoorStorage.replaceAll({
    days: {},
    items: [{ name: 'Imported', goal: 7, time: 1 }]
  })
  assert.equal(next.items[0].name, 'Imported')
  const loaded = await NoorStorage.load()
  assert.equal(loaded.data.items[0].goal, 7)
})
