# GallerySaver — local Capacitor plugin

Saves an exported video straight into the phone gallery (Movies / Automation
Bangla) through the Android MediaStore, so it appears in the gallery
immediately with no share menu and no manual steps.

## Why this exists

`saveFile()` in `www/index.html` used to write the video to the app-private
CACHE folder and open the Android share sheet. The gallery cannot see
app-private files, so the video never appeared in the gallery. Switching the
write to `Directory.EXTERNAL_STORAGE` does not fix it either: on Android 11+
scoped storage blocks raw file writes to shared storage, and
`@capacitor/filesystem` only runs its media scan after a write that already
succeeded. MediaStore is the supported way to write into the public Movies
collection, and it needs no storage permission on Android 10+.

## Layout (standard Capacitor 6 plugin)

- `package.json` — `capacitor.android.src` points at `android/`; `main` is the
  prebuilt `dist/index.js`.
- `android/build.gradle` + `android/src/main/AndroidManifest.xml` — library
  module, same shape as `@capacitor/filesystem` 6.0.2.
- `android/src/main/java/com/automationbangla/gallerysaver/GallerySaverPlugin.java`
  — the native `saveVideo({path, fileName, mimeType})` method.
- `src/definitions.ts` + `src/index.ts` — TypeScript source.
- `dist/index.js` + `dist/index.d.ts` — prebuilt by hand. There is no plugin
  build step in the GitHub workflow (`npm install` → `npx cap sync android`),
  so the distributable is committed directly; if the TS source changes,
  update `dist/` to match.

## Discovery (no workflow change needed)

The root `package.json` lists this package as a `file:` dependency, so
`npm install` links it into `node_modules`, and `npx cap sync android`
(which the workflow already runs) reads the `capacitor` key and registers
the plugin in `android/capacitor.settings.gradle` and
`android/app/src/main/assets/capacitor.plugins.json`. The app then sees it
as `window.Capacitor.Plugins.GallerySaver`.

## Native behaviour

- Called as `saveVideo({filePath, fileName, mimeType, relativePath})` from
  `downloadVideoToGallery()` in `www/index.html` (`path` is also accepted
  as a fallback for the cache file). `relativePath` defaults to
  `"Movies/Automation Bangla"`.
- Android 10+: insert into `MediaStore.Video.Media` with
  `RELATIVE_PATH = relativePath` and `IS_PENDING = 1`, stream
  the bytes from the given cache file, then set `IS_PENDING = 0`. Returns
  the MediaStore content URI string.
- Android 9 and below: no `RELATIVE_PATH`; the full file path is set via
  the `DATA` column instead. This needs `WRITE_EXTERNAL_STORAGE` — if the
  insert throws `SecurityException`, the method rejects (never crashes) and
  the JavaScript side falls back to the share sheet.
- Any failure mid-copy deletes the partial gallery entry and rejects.
