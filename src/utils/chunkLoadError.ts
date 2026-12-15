const CHUNK_RELOAD_KEY = 'firmshake:chunk-reload';
const CHUNK_RELOAD_COUNT_KEY = 'firmshake:chunk-reload-count';
const MAX_CHUNK_RELOADS = 3;

/** True when a dynamic import / Vite chunk failed to load. */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const text = message.toLowerCase();
  return (
    text.includes('failed to fetch dynamically imported module') ||
    text.includes('importing a module script failed') ||
    text.includes('error loading dynamically imported module') ||
    text.includes('expected a javascript') ||
    text.includes('loading chunk') ||
    text.includes('chunkloaderror')
  );
}

export function getChunkReloadCount(): number {
  if (typeof sessionStorage === 'undefined') {
    return 0;
  }
  return Number.parseInt(sessionStorage.getItem(CHUNK_RELOAD_COUNT_KEY) || '0', 10) || 0;
}

/** Clear the in-flight reload flag after the new document boots. Keep the attempt count. */
export function clearChunkReloadFlag(): void {
  if (typeof sessionStorage === 'undefined') {
    return;
  }
  sessionStorage.removeItem(CHUNK_RELOAD_KEY);
}

/**
 * Attempt a navigation reload for a stale/missing lazy chunk.
 * Returns true when a reload was triggered.
 */
export function tryReloadForChunkError(path: string): boolean {
  if (typeof sessionStorage === 'undefined' || typeof window === 'undefined') {
    return false;
  }

  // Same document already started a reload — avoid a tight loop before unload.
  if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
    return false;
  }

  const count = getChunkReloadCount();
  if (count >= MAX_CHUNK_RELOADS) {
    return false;
  }

  sessionStorage.setItem(CHUNK_RELOAD_COUNT_KEY, String(count + 1));
  sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
  window.location.assign(path || '/');
  return true;
}

export function clearChunkReloadState(): void {
  if (typeof sessionStorage === 'undefined') {
    return;
  }
  sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  sessionStorage.removeItem(CHUNK_RELOAD_COUNT_KEY);
}

export { CHUNK_RELOAD_KEY, CHUNK_RELOAD_COUNT_KEY, MAX_CHUNK_RELOADS };
