import { describe, expect, it } from 'vitest';
import {
  applyFsEnvAliases,
  FS_ENV_ALIASES,
  PRIMARY_CLOUD_ENV_ALIASES,
} from '../../scripts/applyFsEnvAliases.mjs';

describe('applyFsEnvAliases', () => {
  it('documents primary Cloud Secrets → Vite aliases (Lucas Secrets UI)', () => {
    expect(PRIMARY_CLOUD_ENV_ALIASES).toEqual([
      ['FIREBASE_API_KEY', 'VITE_FIREBASE_API_KEY'],
      ['FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_AUTH_DOMAIN'],
      ['FIREBASE_PROJECT_ID', 'VITE_FIREBASE_PROJECT_ID'],
      ['FIREBASE_STORAGE_BUCKET', 'VITE_FIREBASE_STORAGE_BUCKET'],
      ['FIREBASE_MESSAGE_SENDER_ID', 'VITE_FIREBASE_MESSAGING_SENDER_ID'],
      ['FIREBASE_APP_ID', 'VITE_FIREBASE_APP_ID'],
    ]);
  });

  it('keeps optional FS_* synonyms including MESSAGE→MESSAGING', () => {
    expect(FS_ENV_ALIASES).toContainEqual([
      'FS_FIREBASE_MESSAGING_SENDER_ID',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
    ]);
    expect(FS_ENV_ALIASES).toContainEqual([
      'FS_FIREBASE_MESSAGE_SENDER_ID',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
    ]);
    expect(FS_ENV_ALIASES).toContainEqual(['FS_API_BASE_URL', 'VITE_API_BASE_URL']);
  });

  it('copies FIREBASE_* into unset VITE_* keys (MESSAGE → MESSAGING)', () => {
    const env: Record<string, string | undefined> = {
      FIREBASE_API_KEY: 'fs-api-key',
      FIREBASE_MESSAGE_SENDER_ID: 'sender-123',
      FIREBASE_PROJECT_ID: 'firmshake-dev',
      FIREBASE_TOKEN: 'deploy-token',
    };

    const applied = applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_API_KEY).toBe('fs-api-key');
    expect(env.VITE_FIREBASE_MESSAGING_SENDER_ID).toBe('sender-123');
    expect(env.VITE_FIREBASE_PROJECT_ID).toBe('firmshake-dev');
    expect(env.FIREBASE_TOKEN).toBe('deploy-token');
    expect(applied).toEqual([
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
    ]);
  });

  it('prefers FIREBASE_* over FS_* when both are set and VITE_* is empty', () => {
    const env: Record<string, string | undefined> = {
      FIREBASE_API_KEY: 'from-primary',
      FS_FIREBASE_API_KEY: 'from-fs',
      VITE_FIREBASE_API_KEY: '',
    };

    applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_API_KEY).toBe('from-primary');
  });

  it('falls back to FS_* when primary FIREBASE_* is unset', () => {
    const env: Record<string, string | undefined> = {
      FS_FIREBASE_APP_ID: 'fs-app-id',
      FS_API_BASE_URL: 'https://api.example.test',
    };

    const applied = applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_APP_ID).toBe('fs-app-id');
    expect(env.VITE_API_BASE_URL).toBe('https://api.example.test');
    expect(applied).toEqual(['VITE_FIREBASE_APP_ID', 'VITE_API_BASE_URL']);
  });

  it('fills empty or whitespace-only VITE_* from aliases', () => {
    const env: Record<string, string | undefined> = {
      FIREBASE_PROJECT_ID: 'firmshake-dev',
      VITE_FIREBASE_PROJECT_ID: '   ',
      FS_GOOGLE_MAPS_API_KEY: 'maps-from-fs',
      VITE_GOOGLE_MAPS_API_KEY: '',
    };

    applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_PROJECT_ID).toBe('firmshake-dev');
    expect(env.VITE_GOOGLE_MAPS_API_KEY).toBe('maps-from-fs');
  });

  it('does not overwrite an already-set VITE_* value', () => {
    const env: Record<string, string | undefined> = {
      FIREBASE_API_KEY: 'from-firebase',
      FS_FIREBASE_API_KEY: 'from-fs',
      VITE_FIREBASE_API_KEY: 'from-vite',
    };

    const applied = applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_API_KEY).toBe('from-vite');
    expect(applied).toEqual([]);
  });

  it('skips blank alias values and leaves FIREBASE_TOKEN alone', () => {
    const env: Record<string, string | undefined> = {
      FIREBASE_APP_ID: '  ',
      FS_FIREBASE_VAPID_KEY: undefined,
      FIREBASE_TOKEN: 'deploy-token',
    };

    const applied = applyFsEnvAliases(env);

    expect(env.VITE_FIREBASE_APP_ID).toBeUndefined();
    expect(env.VITE_FIREBASE_VAPID_KEY).toBeUndefined();
    expect(env.FIREBASE_TOKEN).toBe('deploy-token');
    expect(applied).toEqual([]);
  });
});
