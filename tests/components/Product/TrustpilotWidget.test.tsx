import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { TrustpilotWidget } from '~/components/Product/TrustpilotWidget';

describe('TrustpilotWidget', () => {
    let mockLoadFromElement: jest.Mock;

    beforeEach(() => {
        mockLoadFromElement = jest.fn();
        (window as any).Trustpilot = {
            loadFromElement: mockLoadFromElement,
        };
    });

    afterEach(() => {
        delete (window as any).Trustpilot;
        cleanup();
        // Clean up scripts added to body during test
        const scripts = document.querySelectorAll('script[src*="trustpilot.com"]');
        scripts.forEach(script => {
            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        });
    });

    it('renders the widget container with correct data attributes', () => {
        const { container } = render(<TrustpilotWidget />);
        const widget = container.querySelector('.trustpilot-widget');

        expect(widget).toBeInTheDocument();
        expect(widget).toHaveAttribute('data-locale', 'en-GB');
        expect(widget).toHaveAttribute('data-template-id', '53aa8807dec7e10d38f59f32');
        expect(widget).toHaveAttribute('data-businessunit-id', '5982fc490000ff0005a809d7');
    });

    it('renders the backup link with correct href', () => {
        const { getByRole } = render(<TrustpilotWidget />);
        const link = getByRole('link', { name: /trustpilot/i });
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', 'https://uk.trustpilot.com/review/abelini.com');
        expect(link).toHaveAttribute('target', '_blank');
    });

    it('dynamically loads the Trustpilot bootstrap script', () => {
        render(<TrustpilotWidget />);
        const script = document.querySelector('script[src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"]');
        expect(script).toBeInTheDocument();
        expect((script as HTMLScriptElement).async).toBe(true);
    });

    it('calls Trustpilot.loadFromElement when script loads', () => {
        render(<TrustpilotWidget />);
        const script = document.querySelector('script[src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"]') as HTMLScriptElement;

        // Simulate script load
        if (script.onload) {
            (script.onload as Function)();
        }

        expect(mockLoadFromElement).toHaveBeenCalled();
    });

    it('removes the script on unmount', () => {
        const { unmount } = render(<TrustpilotWidget />);
        const script = document.querySelector('script[src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"]');
        expect(script).toBeInTheDocument();

        unmount();
        const scriptAfterUnmount = document.querySelector('script[src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"]');
        expect(scriptAfterUnmount).not.toBeInTheDocument();
    });
});
