// Define the structure of the data coming from the React Form
export interface NewsletterFormData {
    name: string;
    email: string;
}

// Define the exact structure your ERP API returns
interface ERPRawResponse {
    status?: string;
    success?: boolean;
    message: string;
    email?: string;
    sha256_email?: string;
}

// Define the clean response you want to send back to the UI
export interface NewsletterAPIResponse {
    success: boolean;
    message: string;
    email: string;
    sha256_email: string;
}

/**
 * Service to handle Newsletter subscription
 */
export async function subscribeToNewsletter(
    payload: NewsletterFormData,
    erp_api_url: string,
    shopify_handle: string,
    csrf_token: string
): Promise<NewsletterAPIResponse> {
    const externalPayload = new FormData();
    externalPayload.append('first_name', payload.name);
    externalPayload.append('email', payload.email);
    externalPayload.append('handle', shopify_handle);

    const encodedToken = btoa(csrf_token);
    externalPayload.append('csrfToken', encodedToken);

    try {
        const response = await fetch(`${erp_api_url}news_letter.php`, {
            method: 'POST',
            body: externalPayload
        });

        if (!response.ok) {
            return { success: false, message: 'External server error', email:payload.email, sha256_email: '' };
        }

        const result = await response.json() as ERPRawResponse;

        return {
            success: result?.status === 'success' || result?.success === true,
            message: result?.message || 'Subscription successful!',
            email: payload?.email || '',
            sha256_email: result?.sha256_email || ''
        };
    } catch (error) {
        console.error('ERP API Error:', error);
        return { success: false, message: 'Service temporarily unavailable.', email:'', sha256_email: '' };
    }
}