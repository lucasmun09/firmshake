/**
 * Map Cursor Cloud Agent Secrets onto Vite client env (`VITE_*`).
 *
 * Cloud Secrets refuse names starting with `VITE_`. Lucas stores Firebase web
 * config as bare `FIREBASE_*` (and `FIREBASE_TOKEN` for deploy). At Vite
 * build/dev time this copies each value into the matching `VITE_*` key when
 * that key is unset/empty so `import.meta.env.VITE_*` works.
 *
 * Primary aliases (Secrets UI — already saved):
 *   FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID,
 *   FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGE_SENDER_ID (→ MESSAGING),
 *   FIREBASE_APP_ID. FIREBASE_TOKEN is left as-is (no VITE_ mapping).
 *
 * Optional `FS_*` synonyms remain for API/Maps/reCAPTCHA/VAPID and as
 * fallbacks when a primary `FIREBASE_*` key is unset.
 *
 * Local `.env.local` can keep using `VITE_*` directly — aliases only fill gaps.
 */

/**
 * Primary Cloud Secrets → Vite (applied first).
 * @type {ReadonlyArray<readonly [aliasKey: string, viteKey: string]>}
 */
export const PRIMARY_CLOUD_ENV_ALIASES = Object.freeze([
  ['FIREBASE_API_KEY', 'VITE_FIREBASE_API_KEY'],
  ['FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_AUTH_DOMAIN'],
  ['FIREBASE_PROJECT_ID', 'VITE_FIREBASE_PROJECT_ID'],
  ['FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_STORAGE_BUCKET'],
  // Secrets UI uses MESSAGE (not MESSAGING); Vite expects MESSAGING.
  ['FIREBASE_MESSAGE_SENDER_ID', 'VITE_FIREBASE_MESSAGING_SENDER_ID'],
  ['FIREBASE_APP_ID', 'VITE_FIREBASE_APP_ID'],
]);

/**
 * Optional FS_* synonyms / extras (applied after primary; never overwrite).
 * @type {ReadonlyArray<readonly [aliasKey: string, viteKey: string]>}
 */
export const FS_ENV_ALIASES = Object.freeze([
  ['FS_FIREBASE_API_KEY', 'VITE_FIREBASE_API_KEY'],
  ['FS_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_AUTH_DOMAIN'],
  ['FS_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_PROJECT_ID'],
  ['FS_FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_STORAGE_BUCKET'],
  ['FS_FIREBASE_MESSAGING_SENDER_ID', 'VITE_FIREBASE_MESSAGING_SENDER_ID'],
  ['FS_FIREBASE_MESSAGE_SENDER_ID', 'VITE_FIREBASE_MESSAGING_SENDER_ID'],
  ['FS_FIREBASE_APP_ID', 'VITE_FIREBASE_APP_ID'],
  ['FS_FIREBASE_VAPID_KEY', 'VITE_FIREBASE_VAPID_KEY'],
  ['FS_API_BASE_URL', 'VITE_API_BASE_URL'],
  ['FS_GOOGLE_MAPS_API_KEY', 'VITE_GOOGLE_MAPS_API_KEY'],
  ['FS_RECAPTCHA_SITE_KEY', 'VITE_RECAPTCHA_SITE_KEY'],
]);

/** Combined alias table (primary first). */
export const CLOUD_ENV_ALIASES = Object.freeze([
  ...PRIMARY_CLOUD_ENV_ALIASES,
  ...FS_ENV_ALIASES,
]);

// Back-compat export name used by older docs/tests that listed FS_* only.
export { CLOUD_ENV_ALIASES as ALL_CLOUD_ENV_ALIASES };

/**
 * @param {NodeJS.ProcessEnv | Record<string, string | undefined>} [env]
 * @returns {string[]} Vite keys that were filled from a cloud alias
 */
export function applyFsEnvAliases(env = process.env) {
  /** @type {string[]} */
  const applied = [];

  for (const [aliasKey, viteKey] of CLOUD_ENV_ALIASES) {
    const aliasVal = env[aliasKey];
    if (typeof aliasVal !== 'string' || !aliasVal.trim()) {
      continue;
    }

    const viteVal = env[viteKey];
    if (typeof viteVal === 'string' && viteVal.trim()) {
      continue;
    }

    env[viteKey] = aliasVal;
    applied.push(viteKey);
  }

  return applied;
}
