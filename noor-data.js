(function (root) {
  const SCHEMA_VERSION = 1
  const APP_ID = 'noor'
  const BACKUP_KIND = 'backup'
  const samples = {
    days: {},
    items: [
      { name: 'Durood', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', pron: 'Allahumma salli ala Muhammad', meaning: 'O Allah, send blessings upon Muhammad.', goal: 1000, time: 2, tags: 'Durood, Dua' },
      { name: 'Tasbih', ar: 'سُبْحَانَ اللَّهِ', pron: 'SubhanAllah', meaning: 'Glory be to Allah.', goal: 33, time: 4, tags: 'Dhikr, Praise' },
      { name: 'Istighfar', ar: 'أَسْتَغْفِرُ اللَّهَ', pron: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah.', goal: 100, time: 0, tags: 'Forgiveness, Dhikr' }
    ]
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value))
  }

  function isObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value)
  }

  function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value)
  }

  function normalizeItem(item, index) {
    if (!isObject(item)) throw new Error(`Amal ${index + 1} is not an object`)
    if (typeof item.name !== 'string' || !item.name.trim()) throw new Error(`Amal ${index + 1} needs a name`)
    const goal = Number(item.goal)
    const time = Number(item.time)
    if (!Number.isFinite(goal) || goal < 1) throw new Error(`Amal "${item.name}" has an invalid goal`)
    if (!Number.isFinite(time) || time < 0) throw new Error(`Amal "${item.name}" has an invalid time`)
    const next = {
      name: item.name,
      ar: item.ar == null ? '' : String(item.ar),
      pron: item.pron == null ? '' : String(item.pron),
      meaning: item.meaning == null ? '' : String(item.meaning),
      source: item.source == null ? '' : String(item.source),
      tags: item.tags == null ? '' : String(item.tags),
      goal,
      time,
      favorite: !!item.favorite
    }
    return next
  }

  function normalizeDay(day, key) {
    if (day == null) return { p: [], logs: {} }
    if (!isObject(day)) throw new Error(`Day ${key} is not an object`)
    const prayers = Array.isArray(day.p) ? day.p.map(Boolean) : []
    const logs = {}
    if (day.logs != null) {
      if (!isObject(day.logs)) throw new Error(`Day ${key} has invalid logs`)
      for (const [itemId, values] of Object.entries(day.logs)) {
        if (!Array.isArray(values) || values.some(value => !isFiniteNumber(Number(value)))) {
          throw new Error(`Day ${key} has invalid counts`)
        }
        logs[itemId] = values.map(Number)
      }
    }
    return { p: prayers, logs }
  }

  function normalizeRecord(value) {
    if (!isObject(value)) throw new Error('Backup data must be an object')
    if (!Array.isArray(value.items)) throw new Error('Backup is missing the amal list')
    if (value.days != null && !isObject(value.days)) throw new Error('Backup days must be an object')
    const items = value.items.map(normalizeItem)
    const days = {}
    for (const [key, day] of Object.entries(value.days || {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error(`Day key ${key} is invalid`)
      days[key] = normalizeDay(day, key)
    }
    return { days, items }
  }

  function validateBackupText(text) {
    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new Error('Backup file is not valid JSON')
    }
    return validateBackup(parsed)
  }

  function validateBackup(parsed) {
    if (!isObject(parsed)) throw new Error('Backup must be a JSON object')
    if ('app' in parsed || 'kind' in parsed || 'schemaVersion' in parsed || 'data' in parsed) {
      if (parsed.app !== APP_ID) throw new Error('This file is not a Noor backup')
      if (parsed.kind && parsed.kind !== BACKUP_KIND) throw new Error('This file is not a Noor backup')
      const version = Number(parsed.schemaVersion)
      if (!Number.isInteger(version) || version < 1) throw new Error('Backup schema version is invalid')
      if (version > SCHEMA_VERSION) throw new Error('This backup needs a newer version of Noor')
      return { schemaVersion: version, data: migrateRecord(parsed.data, version).data }
    }
    return { schemaVersion: 0, data: migrateRecord(parsed, 0).data }
  }

  function migrateRecord(record, fromVersion) {
    let version = Number(fromVersion) || 0
    let data = record
    if (version > SCHEMA_VERSION) throw new Error('Saved records need a newer version of Noor')
    while (version < SCHEMA_VERSION) {
      if (version === 0) {
        data = normalizeRecord(data)
        version = 1
        continue
      }
      throw new Error(`No migration is available from schema ${version}`)
    }
    return { data: normalizeRecord(data), version: SCHEMA_VERSION }
  }

  function createBackup(data) {
    return {
      app: APP_ID,
      kind: BACKUP_KIND,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: normalizeRecord(data)
    }
  }

  function seedDatabase() {
    return clone(samples)
  }

  root.NoorData = {
    SCHEMA_VERSION,
    APP_ID,
    samples,
    clone,
    normalizeRecord,
    validateBackup,
    validateBackupText,
    migrateRecord,
    createBackup,
    seedDatabase
  }
})(typeof window !== 'undefined' ? window : globalThis)
