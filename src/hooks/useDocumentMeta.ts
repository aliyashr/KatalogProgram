import { useEffect } from 'react';

export const SITE_NAME = 'Katalog Program Riset dan Pengembangan — Ditjen Risbang';
export const DEFAULT_DESCRIPTION =
  'Katalog program pendanaan riset dan pengembangan Ditjen Risbang Kemdiktisaintek, lengkap dengan rentang TKT, status pendaftaran, dan tautan pengajuan.';

interface DocumentMeta {
  /** Judul halaman; `undefined` = judul situs saja (mis. saat data belum dimuat). */
  title?: string;
  description?: string | null;
}

function setDescription(content: string) {
  let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.name = 'description';
    document.head.appendChild(tag);
  }
  tag.content = content;
}

/** Mengatur `<title>` dan meta description per halaman (SPA). */
export function useDocumentMeta({ title, description }: DocumentMeta) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    setDescription(description?.trim() || DEFAULT_DESCRIPTION);
  }, [title, description]);
}
