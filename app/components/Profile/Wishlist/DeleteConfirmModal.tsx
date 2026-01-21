import { useEffect, useState } from 'react';

type DeleteConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

function DeleteConfirmModal({ isOpen, onClose, onConfirm }: DeleteConfirmModalProps) {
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

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed inset-0 z-150 flex items-center justify-center bg-black/60 transition-opacity duration-300 ${
        isAnimating ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      <div 
        className={`bg-white rounded-3xl shadow-lg p-8 max-w-md w-full mx-4 relative transform transition-all duration-300 ${
          isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="cursor-pointer absolute top-4 right-4 w-12 h-12 flex items-center justify-center bg-black rounded-full text-white hover:bg-gray-800 transition-colors"
          aria-label="Close modal"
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
            <button
              onClick={onConfirm}
              className="btn-white !py-2"
            >
              YES
            </button>

            {/* NO button - black filled */}
            <button
              onClick={onClose}
              className="btn-black !py-2"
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
