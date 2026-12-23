export function resolveGiftPhoto(filename?: string): string | undefined {
  if (!filename) return undefined;
  const normalized = filename.replace(/^\/+/, '');
  if (normalized.includes('..')) return undefined;
  if (normalized.startsWith('gifts/')) {
    return `${import.meta.env.BASE_URL}${normalized}`;
  }
  return undefined;
}
