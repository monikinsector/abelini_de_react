import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useState } from 'react';
import PriceMatchGuarantee from '~/components/Product/PriceMatchGuarantee';
import Modal from '~/components/Common/Modal';

// Mock Hydrogen components
jest.mock('@shopify/hydrogen', () => ({
    Image: ({ src, alt, className }: any) => <img src={src} alt={alt} className={className} />,
}));

describe('PriceMatchGuarantee Component', () => {
    it('renders correctly with static content', () => {
        render(<PriceMatchGuarantee />);

        expect(screen.getByText('Price Match Guarantee*')).toBeInTheDocument();
        expect(screen.getByText(/Have you seen a better price?/i)).toBeInTheDocument();
        expect(screen.getByText(/\+44 \(0\) 2038051270/i)).toBeInTheDocument();
        expect(screen.getByText('How do we do it?')).toBeInTheDocument();
        expect(screen.getByAltText('Value chain')).toBeInTheDocument();
    });

    it('contains the terms and conditions link', () => {
        render(<PriceMatchGuarantee />);
        const link = screen.getByRole('link', { name: /terms and conditions/i });
        expect(link).toHaveAttribute('href', '/terms-of-use#price-match-div');
        expect(link).toHaveAttribute('target', '_blank');
    });
});

describe('Price Match Guarantee Modal Integration', () => {
    const TestModalWrapper = () => {
        const [isOpen, setIsOpen] = useState(false);
        return (
            <div>
                <button onClick={() => setIsOpen(true)}>Open Guarantee</button>
                <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
                    <PriceMatchGuarantee />
                </Modal>
            </div>
        );
    };

    it('opens the modal when the button is clicked', () => {
        render(<TestModalWrapper />);

        // modal should not be in document initially or should be closed
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        const openButton = screen.getByText('Open Guarantee');
        fireEvent.click(openButton);

        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Price Match Guarantee*')).toBeInTheDocument();
    });

    it('closes the modal when the close button is clicked', async () => {
        render(<TestModalWrapper />);

        fireEvent.click(screen.getByText('Open Guarantee'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        const closeButton = screen.getByLabelText('Close modal');
        fireEvent.click(closeButton);

        // Modal has a timeout (200ms) before it unmounts
        await waitFor(() => {
            expect(screen.getByRole('dialog')).toHaveClass('opacity-0');
        });

        // We can wait for it to be removed from DOM if we want, 
        // but the component uses shouldRender which depends on a 200ms timeout
        await waitFor(() => {
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        }, { timeout: 500 });
    });

    it('closes the modal when clicking outside (on the overlay)', async () => {
        render(<TestModalWrapper />);

        fireEvent.click(screen.getByText('Open Guarantee'));

        // The overlay is the first div inside the dialog which has onClick={onClose}
        // In our Modal.tsx, it's the absolute inset-0 div
        const overlay = screen.getByRole('dialog').firstChild;
        if (overlay) fireEvent.click(overlay);

        await waitFor(() => {
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        }, { timeout: 500 });
    });

    it('closes the modal when pressing Escape key', async () => {
        render(<TestModalWrapper />);

        fireEvent.click(screen.getByText('Open Guarantee'));

        fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

        await waitFor(() => {
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        }, { timeout: 500 });
    });
});
