(function (root) {
  const STORAGE_KEY = 'noor1'
  const DB_NAME = 'noor'
  let writeQueue = Promise.resolve()
  let sqliteReady = null

  function queue(task) {
    const run = writeQueue.then(task, task)
    writeQueue = run.then(() => undefined, () => undefined)
    return run
  }

  function isNative() {
    return !!(root.Capacitor && typeof root.Capacitor.isNativePlatform === 'function' && root.Capacitor.isNativePlatform())
  }

  function plugin(name) {
    return root.Capacitor && root.Capacitor.Plugins ? root.Capacitor.Plugins[name] : null
  }

  function readBrowserRaw() {
    try {
      return localStorage.getItem(STORAGE_KEY)
    } catch (error) {
      throw new Error('Could not read saved records')
    }
  }

  function writeBrowser(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  async function loadBrowser() {
    const raw = readBrowserRaw()
    if (raw == null) {
      const data = NoorData.seedDatabase()
      writeBrowser(data)
      return { data, seeded: true, source: 'browser' }
    }
    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error('Saved records are damaged and were left unchanged')
    }
    const migrated = NoorData.migrateRecord(parsed, parsed && parsed.schemaVersion ? parsed.schemaVersion : 0)
    if (JSON.stringify(migrated.data) !== JSON.stringify(parsed)) writeBrowser(migrated.data)
    return { data: migrated.data, seeded: false, source: 'browser' }
  }

  async function sqlite() {
    const api = plugin('CapacitorSQLite')
    if (!api) throw new Error('SQLite is unavailable on this device')
    return api
  }

  async function openNativeDb() {
    if (sqliteReady) return sqliteReady
    sqliteReady = (async () => {
      const api = await sqlite()
      const consistency = await api.checkConnectionsConsistency({ dbNames: [], openModes: [] }).catch(() => null)
      const exists = await api.isConnection({ database: DB_NAME, readonly: false })
      if (!exists.result) {
        await api.createConnection({
          database: DB_NAME,
          encrypted: false,
          mode: 'no-encryption',
          version: 1,
          readonly: false
        })
      }
      await api.open({ database: DB_NAME, readonly: false })
      await api.execute({
        database: DB_NAME,
        transaction: true,
        statements: `
          CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY NOT NULL,
            applied_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS app_state (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            schema_version INTEGER NOT NULL,
            payload TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `
      })
      return api
    })().catch(error => {
      sqliteReady = null
      throw error
    })
    return sqliteReady
  }

  async function readNativeRow(api) {
    const result = await api.query({
      database: DB_NAME,
      statement: 'SELECT schema_version, payload FROM app_state WHERE id = 1',
      values: []
    })
    const rows = result.values || []
    return rows.find(row => row && (row.payload != null || row.schema_version != null)) || null
  }

  async function writeNative(api, data, schemaVersion) {
    const payload = JSON.stringify(data)
    const updatedAt = new Date().toISOString()
    await api.run({
      database: DB_NAME,
      statement: `INSERT INTO schema_migrations(version, applied_at)
        SELECT ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM schema_migrations WHERE version = ?)`,
      values: [schemaVersion, updatedAt, schemaVersion],
      transaction: true
    })
    await api.run({
      database: DB_NAME,
      statement: `INSERT INTO app_state(id, schema_version, payload, updated_at)
        VALUES (1, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET schema_version = excluded.schema_version, payload = excluded.payload, updated_at = excluded.updated_at`,
      values: [schemaVersion, payload, updatedAt],
      transaction: true
    })
  }

  async function loadNative() {
    const api = await openNativeDb()
    let row
    try {
      row = await readNativeRow(api)
    } catch {
      throw new Error('Could not read saved records')
    }
    if (!row) {
      let migratedFromBrowser = null
      const raw = (() => {
        try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
      })()
      if (raw) {
        try {
          migratedFromBrowser = NoorData.migrateRecord(JSON.parse(raw), 0).data
        } catch {
          throw new Error('Existing browser records could not be moved and were left unchanged')
        }
      }
      const data = migratedFromBrowser || NoorData.seedDatabase()
      await writeNative(api, data, NoorData.SCHEMA_VERSION)
      return { data, seeded: !migratedFromBrowser, source: migratedFromBrowser ? 'migrated' : 'native' }
    }
    let parsed
    try {
      parsed = JSON.parse(row.payload)
    } catch {
      throw new Error('Saved records are damaged and were left unchanged')
    }
    const migrated = NoorData.migrateRecord(parsed, Number(row.schema_version) || 0)
    if (migrated.version !== Number(row.schema_version) || JSON.stringify(migrated.data) !== row.payload) {
      await writeNative(api, migrated.data, migrated.version)
    }
    return { data: migrated.data, seeded: false, source: 'native' }
  }

  async function saveNative(data) {
    const api = await openNativeDb()
    const normalized = NoorData.normalizeRecord(data)
    await writeNative(api, normalized, NoorData.SCHEMA_VERSION)
  }

  async function exportBackup(data) {
    const backup = NoorData.createBackup(data)
    const text = JSON.stringify(backup, null, 2)
    const filename = `noor-backup-${new Date().toISOString().slice(0, 10)}.json`
    if (isNative()) {
      const filesystem = plugin('Filesystem')
      const share = plugin('Share')
      if (filesystem && share) {
        const written = await filesystem.writeFile({
          path: filename,
          data: text,
          directory: 'CACHE',
          encoding: 'utf8'
        })
        await share.share({
          title: 'Noor backup',
          text: 'Noor records backup',
          url: written.uri,
          dialogTitle: 'Save Noor backup'
        })
        return { filename, text }
      }
    }
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return { filename, text }
  }

  async function replaceAll(data) {
    const normalized = NoorData.normalizeRecord(data)
    await save(normalized)
    if (!isNative()) writeBrowser(normalized)
    return normalized
  }

  function load() {
    return queue(() => isNative() ? loadNative() : loadBrowser())
  }

  function save(data) {
    return queue(async () => {
      const normalized = NoorData.normalizeRecord(data)
      if (isNative()) await saveNative(normalized)
      else writeBrowser(normalized)
      return normalized
    })
  }

  root.NoorStorage = {
    STORAGE_KEY,
    isNative,
    load,
    save,
    exportBackup,
    replaceAll
  }
})(typeof window !== 'undefined' ? window : globalThis)
