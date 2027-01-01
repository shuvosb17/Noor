# Noor

Noor is an offline Amal and prayer tracker. The same web app runs in the browser and inside the Android APK.

## Daily development

1. Make a small change.
2. Run `npm test`.
3. Commit and push to the private GitHub repository.

Ordinary commits do not publish an APK.

When you want a new installable version:

```bash
npm run release -- patch
```

Use `minor` for a feature and `major` for a breaking change. The release script checks that `main` is clean and matches `origin/main`, runs tests, increments `version.json`, commits, and pushes a `v*` tag. GitHub Actions then builds a signed APK and publishes it to the private repository Releases page.

## Install and update on Android

1. Open the private repository Releases page, or bookmark `/releases/latest`.
2. Sign in to GitHub.
3. Download `Noor-<version>.apk`.
4. Allow installs from the browser if Android asks.
5. Tap **Update**. Do not uninstall the existing app; uninstalling deletes local records.

The app itself works without internet. Internet is only needed to download an update.

## First-time setup

### GitHub account

```bash
gh auth login
gh repo create noor --private --source . --remote origin --push
```

Keep the repository private. Personal records stay on the device, not in Git.

### Signing key

The release key is created once and reused for every update:

```bash
node scripts/create-signing.mjs
```

This writes:

- `signing/keystore.properties` for local Gradle builds (gitignored)
- `%USERPROFILE%\Noor\signing\` with the keystore, encrypted backup, and recovery notes

Copy the encrypted backup and `KEEP-PRIVATE.txt` to a second safe place. If the keystore is lost, Android will refuse in-place updates.

Add these GitHub Actions secrets on the private repository:

- `ANDROID_KEYSTORE_BASE64` from `%USERPROFILE%\Noor\signing\keystore.base64.txt`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS` = `noor`
- `ANDROID_KEY_PASSWORD`

Never commit the keystore, passwords, or backup JSON files.

### Local Android build

Install JDK 21 and the Android SDK, then:

```bash
npm test
npm run sync
cd android
.\gradlew.bat assembleRelease
```

The signed APK is written under `android/app/build/outputs/apk/release/`.

## Browser and phone records

The browser keeps records in localStorage. The Android app keeps a versioned SQLite record. Use **Progress → Export backup** in the browser, then **Import backup** in the Android app. Import asks before replacing records.

Malformed backup files are rejected. If saved records cannot be read, Noor leaves them unchanged and does not replace them with sample data.

## Phone checks

These need a physical Android phone:

1. Install `Noor-1.0.0.apk` and open it in airplane mode.
2. Confirm Bengali text such as `দরুদ` renders with Hind Siliguri.
3. Count an amal, close the app, and reopen it.
4. Import a browser backup.
5. Install the next signed APK with **Update** and confirm the version changes while records remain.

No phone was attached while this project was packaged, so those device checks still need to be done on your phone.

## Reverting a bad release

Android only installs an APK with a higher `versionCode`. To undo a bad change:

1. Revert the code on `main`.
2. Run `npm run release -- patch` so the reverted app ships as a newer version.

## Web preview

```bash
npm start
```

Then open `http://127.0.0.1:4173`.
