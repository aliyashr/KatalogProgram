import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface ModalProps {
  /** Dipanggil saat Esc, klik backdrop, atau tombol tutup. */
  onClose: () => void;
  /** id elemen judul modal. */
  labelledBy: string;
  describedBy?: string;
  /** Kelas tambahan untuk panel (warna, lebar, padding). */
  className?: string;
  children: ReactNode;
}

function getFocusable(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest('[hidden]') && el.getAttribute('aria-hidden') !== 'true',
  );
}

/**
 * Modal generik: backdrop navy transparan + blur, focus trap, Esc & klik backdrop
 * menutup, scroll lock body, dan fokus kembali ke pemicu saat ditutup.
 * Render secara kondisional oleh pemanggil (mount = terbuka).
 */
export function Modal({ onClose, labelledBy, describedBy, className = '', children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const pressStartedOnBackdrop = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel)?.focus();

    // Scroll lock + kompensasi lebar scrollbar agar layout tidak bergeser.
    const { body } = document;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    // Konten di belakang modal tidak bisa difokus / dibaca pembaca layar.
    const appRoot = document.getElementById('root');
    appRoot?.setAttribute('inert', '');

    const onDocKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onDocKeyDown);

    return () => {
      document.removeEventListener('keydown', onDocKeyDown);
      appRoot?.removeAttribute('inert');
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, []);

  const onPanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const items = getFocusable(panelRef.current);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      e.preventDefault();
      return;
    }
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onBackdropMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    pressStartedOnBackdrop.current = e.target === e.currentTarget;
  };
  const onBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (pressStartedOnBackdrop.current && e.target === e.currentTarget) onCloseRef.current();
    pressStartedOnBackdrop.current = false;
  };

  return createPortal(
    <div className="fixed inset-0 z-50 animate-fade overflow-y-auto bg-navy-900/40 backdrop-blur-md">
      <div
        data-testid="modal-backdrop"
        className="flex min-h-full items-center justify-center p-4 sm:p-8"
        onMouseDown={onBackdropMouseDown}
        onClick={onBackdropClick}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          tabIndex={-1}
          onKeyDown={onPanelKeyDown}
          className={`relative w-full animate-pop rounded-2xl bg-white shadow-2xl focus:outline-none ${className}`}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
