import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A simple centered modal with a dimmed backdrop. Closing via the backdrop or the × button both call onClose. */
export function Modal({ title, onClose, children }: ModalProps): JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <button
        aria-label="Close"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-canvas p-6 shadow-none">
        <div className="mb-4 flex items-start justify-between">
          <h2 className="font-heading text-xl text-ink">{title}</h2>
          <button
            aria-label="Close"
            onClick={onClose}
            className="text-ink-muted hover:text-ink"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
