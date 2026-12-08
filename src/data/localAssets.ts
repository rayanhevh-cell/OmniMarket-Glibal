const AISTUDIO_ASSET_MODULES = import.meta.glob('../assets/aistudio/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const AISTUDIO_ASSET_BY_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(AISTUDIO_ASSET_MODULES).map(([modulePath, resolvedUrl]) => {
    const fileName = modulePath.split('/').pop() || modulePath;
    return [fileName, resolvedUrl];
  }),
);

export function resolveLocalAssetUrl(url: string): string {
  const trimmed = String(url || '').trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith('/assets/aistudio/')) {
    const fileName = trimmed.slice('/assets/aistudio/'.length).split('?')[0];
    if (fileName && AISTUDIO_ASSET_BY_NAME[fileName]) {
      return AISTUDIO_ASSET_BY_NAME[fileName];
    }
  }
  return trimmed;
}
