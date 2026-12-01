import { useLocation, useNavigate, type To } from 'react-router-dom';

/** Query param yang dipakai untuk modal: `?daftar=dibuka`, `?program=<slug>`. */
export const MODAL_KEYS = ['daftar', 'program'] as const;
export type ModalKey = (typeof MODAL_KEYS)[number];

/**
 * Disimpan di history state tiap entri modal yang kita push:
 * - modalDepth: berapa entri modal yang sudah di-push di atas entri dasar.
 * - modalBaseClean: entri dasar tidak punya param modal (bukan dari link yang dibagikan).
 */
interface ModalHistoryState {
  modalDepth: number;
  modalBaseClean: boolean;
}

function readState(state: unknown): ModalHistoryState {
  if (state && typeof state === 'object') {
    const s = state as Partial<ModalHistoryState>;
    return {
      modalDepth: typeof s.modalDepth === 'number' ? s.modalDepth : 0,
      modalBaseClean: s.modalBaseClean === true,
    };
  }
  return { modalDepth: 0, modalBaseClean: false };
}

/**
 * State modal disimpan di URL agar link bisa dibagikan dan tombol Back browser
 * menutup modal. Membuka modal = push entri history; menutup = kembali ke entri
 * sebelumnya bila kita yang mem-push-nya, selain itu (link langsung) = replace.
 */
export function useModalParam() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const { modalDepth, modalBaseClean } = readState(location.state);

  const urlWith = (mutate: (p: URLSearchParams) => void): To => {
    const next = new URLSearchParams(location.search);
    mutate(next);
    const search = next.toString();
    return { pathname: location.pathname, search: search ? `?${search}` : '', hash: location.hash };
  };

  const topKey: ModalKey | null = params.has('program')
    ? 'program'
    : params.has('daftar')
      ? 'daftar'
      : null;

  /** Buka modal (push entri history baru). */
  const open = (key: ModalKey, value: string) => {
    const baseClean = modalDepth === 0 ? topKey === null : modalBaseClean;
    navigate(
      urlWith((p) => p.set(key, value)),
      {
        state: {
          modalDepth: modalDepth + 1,
          modalBaseClean: baseClean,
        } satisfies ModalHistoryState,
      },
    );
  };

  /** Tutup modal teratas saja (mis. tombol "Kembali" ke daftar). */
  const back = () => {
    if (modalDepth > 0) {
      navigate(-1);
      return;
    }
    if (!topKey) return;
    navigate(
      urlWith((p) => p.delete(topKey)),
      { replace: true },
    );
  };

  /** Tutup semua modal. */
  const closeAll = () => {
    if (modalDepth > 0 && modalBaseClean) {
      navigate(-modalDepth);
      return;
    }
    navigate(
      urlWith((p) => MODAL_KEYS.forEach((k) => p.delete(k))),
      { replace: true },
    );
  };

  return {
    daftar: params.get('daftar'),
    program: params.get('program'),
    open,
    back,
    closeAll,
  };
}
