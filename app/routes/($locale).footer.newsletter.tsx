import { type ActionFunctionArgs } from '@shopify/remix-oxygen';
import { subscribeToNewsletter, type NewsletterFormData } from '~/services/footerNewsletter.server';

export async function action({ context, request }: ActionFunctionArgs) {
    const formData = await request.formData();
    
    // Extract data from the form
    const name = (formData.get('name') as string || '').trim();
    const email = (formData.get('email') as string || '').trim();

    const payload: NewsletterFormData = { name, email };

    // Check for empty or just whitespace strings
    const errors: string[] = [];

    if (!name){
        errors.push("Name");
    }

    if (!email){
        errors.push("Email");
    }

    if (errors.length > 0) {
        // Joins with " and " if both are missing, otherwise just shows the one
        const fieldList = errors.join(" and "); 
        return {
            success: false,
            message: `Please enter your ${fieldList}.`
        };
    }

    // Email format validation (Regex)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;;
    if (!emailRegex.test(email)) {
        return {
            success: false,
            message: 'Please enter a valid email address.',
        };
    }

    // Environment Configuration Check
    const env = context.env as Env;
    const { ERP_API_URL, SHOPIFY_HANDLE, CSRF_TOKEN } = env;

    if (!ERP_API_URL || !SHOPIFY_HANDLE || !CSRF_TOKEN) {
        return {
            success: false,
            message: 'Newsletter service is not configured.',
        };
    }

    // Call the Service
    const result = await subscribeToNewsletter(payload, ERP_API_URL, SHOPIFY_HANDLE, CSRF_TOKEN);

    // Return the result as JSON to the fetcher
    return result;
}