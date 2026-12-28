import { useState } from 'react';
import './WhatsAppGuide.css';

const CONTACT_URL = 'https://wa.me/923182873948';

export default function WhatsAppGuide() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <aside className="whatsapp-guide" aria-label="University guidance contact">
      <div className="whatsapp-guide__prompt">
        <p>Need University Guidance?</p>
        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          Contact me
        </a>
        <button
          type="button"
          className="whatsapp-guide__close"
          aria-label="Dismiss university guidance contact"
          onClick={() => setVisible(false)}
        >
          ×
        </button>
      </div>
      <a
        className="whatsapp-guide__button"
        href={CONTACT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact me on WhatsApp at +92 318 287 3948"
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 3.1A12.6 12.6 0 0 0 5.2 22.2L3.5 28.5l6.5-1.7A12.6 12.6 0 1 0 16 3.1Z" />
          <path d="M12.1 10.1c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.8.1-1.2.6s-1.5 1.5-1.5 3.6 1.5 4.1 1.7 4.4 2.9 4.6 7.1 6.2c3.5 1.4 4.2 1.1 5 .9.8-.1 2.6-1.1 3-2.1.4-1 .4-1.9.3-2.1-.1-.2-.4-.3-.8-.5l-3-1.4c-.4-.1-.7-.2-1 .2-.3.4-1.1 1.4-1.3 1.7-.2.3-.5.4-.9.1-.4-.2-1.7-.6-3.2-2-.9-.8-1.6-1.8-1.8-2.2-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.3 0-.5-.1-.7l-1.3-3.1Z" />
        </svg>
      </a>
    </aside>
  );
}
