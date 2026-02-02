import { type ReactNode, useEffect, useState } from 'react';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  const [shouldRender, setShouldRender] = useState(isOpen);

  // Mount/unmount with animation
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
    } else {
      // wait for animation to finish before unmount
      const timeout = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999999] flex items-start justify-center bg-black/60 transition-opacity duration-200 overflow-y-auto py-10 ${isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      aria-modal="true"
      role="dialog"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onClose();
          }
        }}
        role="button"
        tabIndex={-1}
        aria-label="Close modal overlay"
      />

      {/* Modal content */}
      <div
        className={`relative z-10 w-fit bg-white rounded-3xl shadow-xl mt-[28px]
        transform transition-all duration-200 ease-out
        ${isOpen
            ? 'translate-y-0 opacity-100'
            : '-translate-y-12 opacity-0'
          }`}
      >
        {/* Header */}
        <div className="flex justify-end p-4 ">
          <div className='rounded-full bg-black text-white flex justify-center items-center py-1 px-2 hover:opacity-80 cursor-pointer'>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="text-xl font-bold leading-none"
            >
              ×
            </button>
          </div>
        </div>

        {title && (
          <h3 className="text-center text-xl font-semibold text-[#111]">
            {title}
          </h3>
        )}

        {/* Body */}
        <div className="px-6 pb-6 text-sm text-[#626262]">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
