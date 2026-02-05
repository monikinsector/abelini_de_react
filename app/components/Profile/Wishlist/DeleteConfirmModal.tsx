import { useEffect, useState } from 'react';
import { useFetcher } from 'react-router';

type DeleteConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  id: string;
};

function DeleteConfirmModal({ isOpen, onClose, id }: Readonly<DeleteConfirmModalProps>) {
  const fetcher = useFetcher();
  const [isAnimating, setIsAnimating] = useState(false);

  // Close modal on ESC key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      setIsAnimating(true);
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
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
    if (fetcher.state === 'idle' && fetcher.data?.success) {
      onClose();
    }
  }, [fetcher.state, fetcher.data]);
  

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
        {/* Close button */}
        <button
          onClick={onClose}
          className="cursor-pointer absolute top-4 right-4 w-12 h-12 flex items-center justify-center bg-black rounded-full text-white hover:bg-gray-800 transition-colors"
          aria-label="Close modal"
          disabled={fetcher.state === 'submitting'}
        >
          X
        </button>

        {/* Modal content */}
        <div className="text-center mt-8 mb-8 py-8">
          <h2 className="text-2xl md:text-xl font-normal mb-8">
            Do you want to remove this product?
          </h2>

          <div className="flex gap-4 justify-center items-center">
            {/* YES button - white with border */}
            <fetcher.Form method="delete" action="/checkout/wishlist">
            <input type="hidden" name="id" value={id} />
              <button
              className="btn-white !py-2"
              disabled={fetcher.state === 'submitting'}
            >
              {fetcher.state === 'submitting' ? 'Removing...' : 'YES'}
              </button>
            </fetcher.Form>

            {/* NO button - black filled */}
            <button
              onClick={onClose}
              className="btn-black !py-2"
              disabled={fetcher.state === 'submitting'}
            >
              NO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
