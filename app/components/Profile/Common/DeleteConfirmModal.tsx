import { useEffect, useState } from 'react';
import { useFetcher } from 'react-router';

type DeleteConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  action: string;
  method: 'delete' | 'DELETE';
  fields: Record<string, string>;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
};

function DeleteConfirmModal({
  isOpen,
  onClose,
  title,
  action,
  method,
  fields,
  confirmLabel = 'YES',
  cancelLabel = 'NO',
  loadingLabel = 'Removing...',
}: DeleteConfirmModalProps) {
  const fetcher = useFetcher();
  const [isAnimating, setIsAnimating] = useState(false);

  const isLoading = fetcher.state === 'submitting';
  const error = (fetcher.data as { error?: string } | undefined)?.error;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      setIsAnimating(true);
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      setIsAnimating(false);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data && !(fetcher.data as { error?: string }).error) {
      onClose();
    }
  }, [fetcher.state, fetcher.data, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-150 flex items-center justify-center bg-black/60 transition-opacity duration-300 ${
        isAnimating ? 'opacity-100' : 'opacity-0'
      }`}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClose();
        }
      }}
    >
      <div
        className={`bg-white rounded-3xl shadow-lg p-8 max-w-md w-full mx-4 relative transform transition-all duration-300 ${
          isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        role='button'
        tabIndex={1}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="cursor-pointer absolute top-4 right-4 w-12 h-12 flex items-center justify-center bg-black rounded-full text-white hover:bg-gray-800 transition-colors"
          aria-label="Close modal"
        >
          X
        </button>

        <div className="text-center mt-8 mb-8 py-8">
          <h2 className="text-2xl md:text-xl font-normal mb-8">{title}</h2>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-4 justify-center items-center">
            <fetcher.Form method={method} action={action}>
              {Object.entries(fields).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
              <button
                type="submit"
                className="btn-white !py-2"
                disabled={isLoading}
              >
                {isLoading ? loadingLabel : confirmLabel}
              </button>
            </fetcher.Form>

            <button type="button" onClick={onClose} className="btn-black !py-2">
              {cancelLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
