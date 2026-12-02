import { Link } from 'react-router-dom';
import { PagePlaceholder } from './PagePlaceholder';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({ title: 'Halaman tidak ditemukan' });
  return (
    <PagePlaceholder title="Halaman tidak ditemukan">
      <p>Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full bg-gold px-6 py-2.5 font-semibold text-navy-900 hover:brightness-95"
      >
        Kembali ke Beranda
      </Link>
    </PagePlaceholder>
  );
}
