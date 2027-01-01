import { createCipheriv, randomBytes, scryptSync } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const localDir = join(root, 'signing')
const backupDir = join(homedir(), 'Noor', 'signing')
const alias = 'noor'
const storePassword = randomBytes(18).toString('base64url')
const keyPassword = storePassword
const backupPassphrase = randomBytes(18).toString('base64url')

function findKeytool() {
  const candidates = [
    process.env.JAVA_HOME && join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'keytool.exe' : 'keytool'),
    'C:\\Program Files\\Microsoft\\jdk-21.0.13.103-hotspot\\bin\\keytool.exe',
    'keytool'
  ].filter(Boolean)
  return candidates.find(path => path === 'keytool' || existsSync(path))
}

if (existsSync(join(backupDir, 'noor-release.jks')) || existsSync(join(localDir, 'keystore.properties'))) {
  console.error('Signing files already exist. Refusing to overwrite the release key.')
  process.exit(1)
}

const keytool = findKeytool()
if (!keytool) {
  console.error('keytool was not found. Install JDK 21 and retry.')
  process.exit(1)
}

mkdirSync(localDir, { recursive: true })
mkdirSync(backupDir, { recursive: true })

const keystorePath = join(backupDir, 'noor-release.jks')
execFileSync(keytool, [
  '-genkeypair',
  '-keystore', keystorePath,
  '-alias', alias,
  '-keyalg', 'RSA',
  '-keysize', '2048',
  '-validity', '10000',
  '-storepass', storePassword,
  '-keypass', keyPassword,
  '-dname', 'CN=Noor, OU=Amal, O=Noor, L=Dhaka, ST=Dhaka, C=BD'
], { stdio: 'inherit' })

writeFileSync(join(localDir, 'keystore.properties'), [
  `storeFile=${keystorePath.replaceAll('\\', '/')}`,
  `storePassword=${storePassword}`,
  `keyAlias=${alias}`,
  `keyPassword=${keyPassword}`,
  ''
].join('\n'))

const keystoreBase64 = readFileSync(keystorePath).toString('base64')
const salt = randomBytes(16)
const iv = randomBytes(12)
const key = scryptSync(backupPassphrase, salt, 32)
const cipher = createCipheriv('aes-256-gcm', key, iv)
const encrypted = Buffer.concat([
  cipher.update(JSON.stringify({ alias, storePassword, keyPassword, keystoreBase64 })),
  cipher.final()
])
writeFileSync(join(backupDir, 'noor-release.backup.json'), JSON.stringify({
  kdf: 'scrypt',
  cipher: 'aes-256-gcm',
  salt: salt.toString('base64'),
  iv: iv.toString('base64'),
  tag: cipher.getAuthTag().toString('base64'),
  data: encrypted.toString('base64')
}, null, 2))

writeFileSync(join(backupDir, 'KEEP-PRIVATE.txt'), [
  'Noor Android release signing backup',
  'Keep this folder private. Losing the keystore means future APKs cannot update the installed app.',
  '',
  `Keystore: ${keystorePath}`,
  `Alias: ${alias}`,
  `Store password: ${storePassword}`,
  `Key password: ${keyPassword}`,
  `Encrypted backup passphrase: ${backupPassphrase}`,
  '',
  'GitHub Actions secrets:',
  'ANDROID_KEYSTORE_BASE64',
  'ANDROID_KEYSTORE_PASSWORD',
  'ANDROID_KEY_ALIAS=noor',
  'ANDROID_KEY_PASSWORD',
  ''
].join('\n'))

copyFileSync(keystorePath, join(localDir, 'noor-release.jks'))
writeFileSync(join(backupDir, 'keystore.base64.txt'), keystoreBase64)
console.log(`Created the release keystore in ${backupDir}`)
console.log('Local Gradle signing is configured in signing/keystore.properties')
