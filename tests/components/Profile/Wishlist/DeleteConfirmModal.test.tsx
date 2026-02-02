import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DeleteConfirmModal from '~/components/Profile/Wishlist/DeleteConfirmModal';

const mockOnClose = jest.fn();

const mockUseFetcher = jest.fn();
jest.mock('react-router', () => ({
  useFetcher: () => mockUseFetcher(),
}));

const defaultFetcher = {
  Form: ({ children, method, action }: any) => (
    <form data-testid="fetcher-form" method={method} action={action}>
      {children}
    </form>
  ),
  state: 'idle' as const,
  data: null as { success?: boolean } | null,
};

describe('DeleteConfirmModal (Wishlist)', () => {
  beforeEach(() => {
    mockOnClose.mockClear();
    mockUseFetcher.mockReturnValue(defaultFetcher);
  });

  describe('when closed', () => {
    it('returns null and does not render', () => {
      const { container } = render(
        <DeleteConfirmModal isOpen={false} onClose={mockOnClose} id="variant-123" />
      );
      expect(container.firstChild).toBeNull();
    });
  });

  describe('when open', () => {
    it('renders modal with title', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      expect(screen.getByText('Do you want to remove this product?')).toBeInTheDocument();
    });

    it('renders YES and NO buttons', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      expect(screen.getByRole('button', { name: 'YES' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'NO' })).toBeInTheDocument();
    });

    it('renders close (X) button', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      expect(screen.getByRole('button', { name: 'Close modal' })).toBeInTheDocument();
    });

    it('renders hidden input with id', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      const input = screen.getByDisplayValue('variant-123');
      expect(input).toHaveAttribute('name', 'id');
      expect(input).toHaveAttribute('type', 'hidden');
    });

    it('calls onClose when NO is clicked', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      fireEvent.click(screen.getByRole('button', { name: 'NO' }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when close (X) button is clicked', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('renders form with correct action and method', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      const form = screen.getByTestId('fetcher-form');
      expect(form).toHaveAttribute('action', '/checkout/wishlist');
      expect(form).toHaveAttribute('method', 'delete');
    });

    it('calls onClose when overlay (backdrop) is clicked', () => {
      const { container } = render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      const overlay = container.querySelector('.fixed.inset-0');
      expect(overlay).toBeInTheDocument();
      fireEvent.click(overlay!);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose when inner content is clicked (stopPropagation)', () => {
      const { container } = render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      const innerCard = container.querySelector('.bg-white.rounded-3xl');
      expect(innerCard).toBeInTheDocument();
      fireEvent.click(innerCard!);
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('calls onClose when Escape key is pressed', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose when a key other than Escape is pressed', () => {
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      fireEvent.keyDown(document, { key: 'Enter' });
      fireEvent.keyDown(document, { key: 'a' });
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('calls onClose when fetcher returns success (idle + data.success)', () => {
      mockUseFetcher.mockReturnValue({
        ...defaultFetcher,
        state: 'idle',
        data: { success: true },
      });
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('shows Removing... and disables button when fetcher is submitting', () => {
      mockUseFetcher.mockReturnValue({
        Form: defaultFetcher.Form,
        state: 'submitting' as const,
        data: null,
      });
      render(
        <DeleteConfirmModal isOpen={true} onClose={mockOnClose} id="variant-123" />
      );
      const yesButton = screen.getByRole('button', { name: 'Removing...' });
      expect(yesButton).toBeInTheDocument();
      expect(yesButton).toBeDisabled();
    });
  });
});
