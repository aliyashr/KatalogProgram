import { useEffect, useRef, useState } from 'react';

/**
 * `true` setelah elemen pertama kali masuk layar (sekali saja, tidak diulang saat scroll balik).
 * Dipakai untuk animasi muncul-saat-scroll. Tanpa IntersectionObserver (mis. test) atau bila
 * pengguna memilih kurangi gerak, langsung `true` agar konten tidak pernah tersembunyi.
 */
export function useInView<T extends Element>(rootMargin = '0px 0px -15% 0px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(
    () =>
      typeof IntersectionObserver === 'undefined' ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );

  useEffect(() => {
    if (inView || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return { ref, inView };
}
