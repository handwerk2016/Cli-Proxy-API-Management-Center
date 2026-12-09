import { apiClient } from './client';

export function normalizeConfigETag(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const tag = value.trim();
  // Compression proxies may weaken the v8 config's on-disk SHA-256 token.
  if (/^W\/"[0-9a-f]{64}"$/.test(tag)) return tag.slice(2);
  return /^"[!\x23-\x7e\x80-\xff]*"$/.test(tag) ? tag : null;
}

/** Capture before a config read and check immediately before its dependent write. */
export function guardConfigConnection(): () => void {
  const revision = apiClient.getConnectionRevision();
  return () => {
    if (revision !== apiClient.getConnectionRevision()) {
      throw new DOMException('The management connection changed.', 'AbortError');
    }
  };
}

/** Only an absent persisted config field is optional, not a missing API route. */
export const isMissingConfigValue = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'status' in error &&
  error.status === 404 &&
  'apiCode' in error &&
  error.apiCode === 'not_found';

export async function getConfigValue<T>(path: string, defaultValue: T): Promise<T> {
  try {
    return await apiClient.get<T>(path);
  } catch (error) {
    if (isMissingConfigValue(error)) return defaultValue;
    throw error;
  }
}
