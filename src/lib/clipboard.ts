function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function writeText(text: string): Promise<void> {
  if (isTauri()) {
    const { writeText: tauriWriteText } = await import('@tauri-apps/plugin-clipboard-manager');
    await tauriWriteText(text);
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  throw new Error('Clipboard API is unavailable in this environment.');
}
