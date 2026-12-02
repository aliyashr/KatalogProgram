import motif from '../../assets/logos/ditjen-motif.png';

/**
 * Motif latar halaman publik: gambar motif Ditjen Risbang (`assets/logos/ditjen-motif.png`,
 * versi transparan dari "Untitled design (9).png") di beberapa tepi layar, pudar dan menempel
 * saat menggulir. Area tengah dibiarkan bersih; kartu & panel tetap putih di atasnya.
 */
export function DitjenMotif() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img
        src={motif}
        alt=""
        className="absolute -right-10 top-[18%] w-48 opacity-30 sm:w-72 lg:w-96"
      />
      <img
        src={motif}
        alt=""
        className="absolute -left-12 bottom-[8%] w-40 opacity-30 sm:w-64 lg:w-80"
      />
      <img
        src={motif}
        alt=""
        className="absolute bottom-[4%] right-[10%] hidden w-36 opacity-20 lg:block"
      />
    </div>
  );
}
