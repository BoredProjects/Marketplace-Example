"use client";

import { ReactNode, useEffect, useRef } from "react";

interface ModalProps {
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
  className?: string;
  /** Show the round ✕ button in the corner (default true). */
  showClose?: boolean;
  children: ReactNode;
}

/**
 * Dialog with a dimmed backdrop. Closes on Escape or a backdrop click, moves focus
 * into the dialog when it opens and back to where it was when it closes, and stops
 * the page behind it from scrolling.
 */
export default function Modal({ onClose, label, className = "", showClose = true, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        {showClose && <CloseButton onClick={onClose} />}
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`modal__close ${className}`} onClick={onClick} aria-label="Close">
      ✕
    </button>
  );
}
