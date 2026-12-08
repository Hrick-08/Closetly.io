import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../common/Icon';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal dialog rendered in a portal.
 * - closes on Escape or backdrop click (unless `dismissible={false}`)
 * - locks body scroll while open
 * - moves focus inside on open, restores it on close, traps Tab
 */
export function Modal({
  open,
  onClose,
  title,
  iconClassName = 'bi bi-image',
  children,
  footer,
  className = 'wb-modal',
  overlayClassName = 'wb-overlay',
  headerClassName = 'wb-modal-header',
  closeClassName = 'wb-close',
  label,
  dismissible = true,
  initialFocusRef,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const focusTarget = initialFocusRef?.current
      || dialogRef.current?.querySelector(FOCUSABLE)
      || dialogRef.current;
    focusTarget?.focus?.();

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && dismissible) {
        event.stopPropagation();
        onClose?.();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, onClose, dismissible, initialFocusRef]);

  if (!open) return null;

  return createPortal(
    <div
      className={overlayClassName}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        className={className}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        tabIndex={-1}
      >
        {title && (
          <div className={headerClassName}>
            <h3 id={titleId}>
              {iconClassName && <Icon className={iconClassName} aria-hidden="true" />} {title}
            </h3>
            <button type="button" className={closeClassName} onClick={onClose} aria-label="Close">
              <Icon className="bi bi-x-lg" />
            </button>
          </div>
        )}
        {children}
        {footer}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
