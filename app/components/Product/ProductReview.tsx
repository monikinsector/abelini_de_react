// app/components/TrustpilotProductReviews.jsx
export function TrustpilotProductReviews({ productName = '', sku = '' }) {
    const buildTrustpilotUrl = () => {
        const baseUrl = 'https://widget.trustpilot.com/trustboxes/5717796816f630043868e2e8/index.html';

        const queryParams = new URLSearchParams({
            templateId: '5717796816f630043868e2e8',
            businessunitId: '5982fc490000ff0005a809d7',
        });

        const hashParams = new URLSearchParams({
            locale: 'en-US',
            styleHeight: '500px',
            styleWidth: '100%',
            theme: 'light',
            textColor: '#191919',
            starColor: '#00b67a',
            fullwidth: 'false',
            noReviews: 'hide',
        });

        if (productName) {
            hashParams.append('name', productName);
        }
        if (sku) {
            hashParams.append('sku', sku);
        }

        return `${baseUrl}?${queryParams.toString()}#${hashParams.toString()}`;
    };

    return (
        <iframe
            title="Customer reviews powered by Trustpilot"
            loading="lazy"
            src={buildTrustpilotUrl()}
            style={{
                position: 'relative',
                height: '500px',
                width: '100%',
                borderStyle: 'none',
                display: 'block',
                overflow: 'hidden',
            }}
            className="border-0"
        />

    );
}