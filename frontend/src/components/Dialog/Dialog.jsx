import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '../../hooks/useScrollLock.js';
import './Dialog.css';

// rendered into <body>, so it always sits over the whole screen. Leave out onClose to force a choice.
export default function Dialog({ title, onClose, children }) {
  const cardRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useScrollLock(true);
  useEffect(() => {
    const previous = document.activeElement;
    const card = cardRef.current;
    const focusable = () => [...card.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')];
    (focusable()[0] || card).focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && closeRef.current) closeRef.current();
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) { e.preventDefault(); card.focus(); return; }
      if (e.shiftKey && (document.activeElement === items[0] || !card.contains(document.activeElement))) {
        e.preventDefault(); items.at(-1).focus();
      } else if (!e.shiftKey && (document.activeElement === items.at(-1) || !card.contains(document.activeElement))) {
        e.preventDefault(); items[0].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, []);

  return createPortal(
    <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialog__backdrop" onClick={onClose} />
      <div ref={cardRef} className="dialog__card" tabIndex={-1} data-lenis-prevent>
        <h2 className="dialog__title">{title}</h2>
        {children}
      </div>
    </div>,
    document.body
  );
}
