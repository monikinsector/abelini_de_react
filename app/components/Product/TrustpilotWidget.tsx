import { useEffect, useRef } from 'react';

export function TrustpilotWidget() {
    const widgetRef = useRef(null);

    useEffect(() => {
        // Only run on client side
        if (typeof window === 'undefined') return;

        // Load Trustpilot script dynamically
        const script = document.createElement('script');
        script.src = 'https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js';
        script.async = true;

        script.onload = () => {
            const trustpilot = (window as any).Trustpilot;

            if (trustpilot && widgetRef.current) {
                trustpilot.loadFromElement(widgetRef.current, true);
            }
        };

        document.body.appendChild(script);

        return () => {
            // Cleanup script on unmount
            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        };
    }, []);

    return (
        <div
            ref={widgetRef}
            className="trustpilot-widget"
            data-locale="en-GB"
            data-template-id="53aa8807dec7e10d38f59f32"
            data-businessunit-id="5982fc490000ff0005a809d7"
            data-style-height="120px"
            data-style-width="300px"
            data-theme="light"
            data-stars="1,2,3,4,5"
            data-review-languages="en"
        >
            <a
                href="https://uk.trustpilot.com/review/abelini.com"
                target="_blank"
                rel="noopener noreferrer"
            >
                Trustpilot
            </a>
        </div>
    );
}