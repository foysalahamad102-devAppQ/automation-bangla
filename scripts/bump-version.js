#!/usr/bin/env node
/**
 * Automation Bangla — version bump / publish helper.
 *
 * Two modes (run from the repo root, e.g. in the GitHub workflow):
 *
 *   node scripts/bump-version.js bump
 *     Reads Firestore doc app/version, sets newCode = code + 1 (1 when the
 *     doc does not exist yet), patches APP_VERSION_CODE in www/index.html
 *     to newCode, and prints code/tag/apkUrl as GitHub outputs
 *     (code, tag, apkUrl) for the later release step.
 *
 *   node scripts/bump-version.js publish
 *     Writes {code, name, apkUrl, notes} to Firestore doc app/version,
 *     using VERSION_CODE / VERSION_TAG / VERSION_APK_URL from the env
 *     (the bump step's outputs). The apkUrl is the GitHub Pages URL
 *     (https://foysalahamad102-devappq.github.io/automation-bangla/app-debug.apk):
 *     GitHub release assets send no CORS header, so the app's in-app
 *     fetch cannot read them, while Pages serves with
 *     Access-Control-Allow-Origin: *.
 *
 * The service account comes from the FIREBASE_SERVICE_ACCOUNT_JSON env var
 * (GitHub secret). If the secret is missing or invalid, BOTH modes only
 * warn and exit 0 — the APK build must never fail because of versioning.
 * The same rule applies to Firestore errors: warn, fall back to the
 * baked-in code from www/index.html, and keep going.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = 'foysalahamad102-devAppQ/automation-bangla';
const INDEX_PATH = path.join(__dirname, '..', 'www', 'index.html');
const CODE_RE = /const APP_VERSION_CODE\s*=\s*(\d+)\s*;/;

function tagFor(code) { return 'v' + code; }
function apkUrlFor(code) {
  // GitHub Pages URL (not the release asset): release assets send no
  // Access-Control-Allow-Origin header, so the app's in-app fetch cannot
  // read them. The workflow copies each built APK to docs/app-debug.apk,
  // which Pages serves with Access-Control-Allow-Origin: *.
  return 'https://foysalahamad102-devappq.github.io/automation-bangla/app-debug.apk';
}
function emitOutput(name, value) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) fs.appendFileSync(out, name + '=' + value + '\n');
  else console.log(name + '=' + value);
}
function bakedCode() {
  const src = fs.readFileSync(INDEX_PATH, 'utf8');
  const m = src.match(CODE_RE);
  if (!m) throw new Error('APP_VERSION_CODE not found in www/index.html');
  return parseInt(m[1], 10);
}
function patchCode(code) {
  const src = fs.readFileSync(INDEX_PATH, 'utf8');
  if (!CODE_RE.test(src)) throw new Error('APP_VERSION_CODE not found in www/index.html');
  fs.writeFileSync(INDEX_PATH, src.replace(CODE_RE, 'const APP_VERSION_CODE=' + code + ';'));
}

/* Returns the parsed service account object, null when the secret is
   missing, or the string 'invalid' when it is set but not usable. */
function loadServiceAccount() {
  const raw = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    if (!sa || typeof sa !== 'object' || !sa.private_key || !sa.client_email) {
      throw new Error('service-account JSON needs private_key and client_email');
    }
    return sa;
  } catch (e) {
    console.warn('::warning::FIREBASE_SERVICE_ACCOUNT_JSON is set but is not a usable service-account JSON (' + e.message + ') — version bump skipped, building with the baked-in code.');
    return 'invalid';
  }
}

function getFirestore(sa) {
  let admin;
  try {
    admin = require('firebase-admin');
  } catch (e) {
    console.warn('::warning::firebase-admin is not installed (' + e.message + ') — version bump skipped, building with the baked-in code.');
    return null;
  }
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) });
  return admin.firestore();
}

async function bump() {
  let code;
  try {
    code = bakedCode();
  } catch (e) {
    console.warn('::warning::Cannot read the baked-in version code: ' + e.message + ' — skipping the version bump and the release (the APK still builds).');
    return;
  }
  const sa = loadServiceAccount();
  if (sa === null) {
    console.warn('::warning::FIREBASE_SERVICE_ACCOUNT_JSON secret is not set — version bump skipped. The APK will be built with the baked-in version code v' + code + '.');
  } else if (sa !== 'invalid') {
    const db = getFirestore(sa);
    if (db) {
      try {
        const snap = await db.doc('app/version').get();
        const current = snap.exists ? (Number(snap.data().code) || 0) : 0;
        const next = current + 1;
        patchCode(next);
        code = next;
        console.log('Version bumped: ' + current + ' -> ' + next);
      } catch (e) {
        console.warn('::warning::Could not read Firestore app/version (' + e.message + ') — building with the baked-in code v' + code + '.');
      }
    }
  }
  emitOutput('code', String(code));
  emitOutput('tag', tagFor(code));
  emitOutput('apkUrl', apkUrlFor(code));
}

async function publish() {
  const code = Number(process.env.VERSION_CODE);
  const tag = process.env.VERSION_TAG || (Number.isFinite(code) ? tagFor(code) : '');
  const apkUrl = process.env.VERSION_APK_URL || (Number.isFinite(code) ? apkUrlFor(code) : '');
  const notes = process.env.VERSION_NOTES || 'নতুন আপডেট এসেছে। অ্যাপের ভেতর থেকেই আপডেট করুন।';
  if (!Number.isFinite(code) || code <= 0 || !tag || !apkUrl) {
    console.warn('::warning::No version code to publish (VERSION_CODE missing) — Firestore app/version was NOT updated.');
    return;
  }
  const sa = loadServiceAccount();
  if (sa === null) {
    console.warn('::warning::FIREBASE_SERVICE_ACCOUNT_JSON secret is not set — Firestore app/version was NOT updated. The release is published, but the app will not show an update badge until the secret is set.');
    return;
  }
  if (sa === 'invalid') {
    console.warn('::warning::FIREBASE_SERVICE_ACCOUNT_JSON is invalid — Firestore app/version was NOT updated.');
    return;
  }
  const db = getFirestore(sa);
  if (!db) return;
  try {
    await db.doc('app/version').set({ code, name: tag, apkUrl, notes });
    const snap = await db.doc('app/version').get();
    console.log('Firestore app/version is now: ' + JSON.stringify(snap.data()));
  } catch (e) {
    console.warn('::warning::Could not write Firestore app/version (' + e.message + ') — the release is published, but the app will not show an update badge until this is fixed.');
  }
}

(async () => {
  const mode = process.argv[2];
  if (mode === 'bump') await bump();
  else if (mode === 'publish') await publish();
  else {
    console.error('Usage: node scripts/bump-version.js <bump|publish>');
    process.exit(2);
  }
})().catch((e) => {
  console.error('bump-version failed: ' + (e && e.message));
  process.exit(1);
});
