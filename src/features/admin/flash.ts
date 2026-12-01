/** Pesan singkat yang dibawa lewat `location.state` ke halaman admin berikutnya. */
export interface AdminFlashState {
  flash?: string;
}

export function readFlash(state: unknown): string | undefined {
  if (state !== null && typeof state === 'object' && 'flash' in state) {
    const { flash } = state as AdminFlashState;
    return typeof flash === 'string' ? flash : undefined;
  }
  return undefined;
}
