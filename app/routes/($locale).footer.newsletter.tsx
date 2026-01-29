import { type ActionFunctionArgs } from '@shopify/remix-oxygen';
import { subscribeToNewsletter, type NewsletterFormData } from '~/services/footerNewsletter.server';

export async function action({ context, request }: ActionFunctionArgs) {
    const formData = await request.formData();
    
    // 1. Extract data from the form
    const payload: NewsletterFormData = {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
    };

    // 2. Simple Validation Business Logic
    if (!payload.email || !payload.name) {
        return {
            success: false,
            message: 'Missing required fields.'
        };
    }

    // context.env is typed as unknown in ActionFunctionArgs; assert Env for custom vars
    const env = context.env as Env;
    const ERP_API_URL = env.ERP_API_URL;
    const SHOPIFY_HANDLE = env.SHOPIFY_HANDLE;

    if (!ERP_API_URL || !SHOPIFY_HANDLE) {
        return {
            success: false,
            message: 'Newsletter service is not configured.',
        };
    }

    // 3. Call the Service
    const result = await subscribeToNewsletter(payload, ERP_API_URL, SHOPIFY_HANDLE);

    // 4. Return the result as JSON to the fetcher
    return result;
}