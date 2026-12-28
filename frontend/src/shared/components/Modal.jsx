import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

const SIZE_MAP = {
  sm:   'max-w-sm',
  md:   'max-w-md',
  lg:   'max-w-2xl',
  xl:   'max-w-4xl',
  full: 'max-w-6xl',
};

/**
 * Reusable modal dialog.
 *
 * Props:
 *   isOpen   bool
 *   onClose  fn
 *   title    string
 *   size     'sm' | 'md' | 'lg' | 'xl' | 'full'  (default 'md')
 *   children ReactNode  (modal body)
 *   footer   ReactNode  (rendered in the bottom action bar)
 *   noPadding  bool  (skip px-6 py-6 on body — useful for custom padding)
 */
export default function Modal({ isOpen, ...props }) {
  return isOpen ? <Dialog {...props} /> : null;
}

// <dialog> nativo: deja inerte la página, encierra el foco y lo devuelve al cerrar.
// Va aparte de Modal para que close() corra antes de quitar el elemento de la página.
function Dialog({
  onClose,
  title,
  size = 'md',
  children,
  footer,
  noPadding = false,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="fixed inset-0 w-full h-full max-w-none max-h-none flex items-center justify-center p-4 text-base backdrop:bg-transparent"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      // El navegador puede cerrarlo sin pasar por onCancel (segundo Escape seguido).
      onClose={(e) => { if (!e.currentTarget.open) onClose(); }}
      // margin en línea: el space-y-* de la página le gana a una clase m-0
      style={{ margin: 0, backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`bg-white rounded-xl shadow-2xl w-full ${SIZE_MAP[size] || SIZE_MAP.md} max-h-[92vh] flex flex-col`}
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between px-6 py-2.5 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <h2 id={titleId} className="text-lg font-semibold" style={{ color: 'var(--color-base)' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            type="button"
            className="w-11 h-11 -mr-3 flex items-center justify-center rounded-lg transition-colors"
            style={{ color: 'var(--color-muted)' }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--color-body-bg)';
              e.currentTarget.style.color = 'var(--color-base)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '';
              e.currentTarget.style.color = 'var(--color-muted)';
            }}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <div className={`flex-1 overflow-y-auto ${noPadding ? '' : 'p-6'}`}>
          {children}
        </div>

        {/* ── Footer ──────────────────────────────────────────────────── */}
        {footer && (
          <div
            className="flex-shrink-0 flex items-center justify-end gap-3 px-6 py-4"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
