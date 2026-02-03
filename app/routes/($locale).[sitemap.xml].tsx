import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import { fetchSitemap, type SwaggerEnv, type SitemapFormData } from '~/services/sitemap.server';

export async function loader({params, context}: LoaderFunctionArgs) {
  try {
    // Get API_URL, API_AUTH & HANDLE  from environment variables
    const swaggerEnv: SwaggerEnv = {
      SWAGGER_API_URL: (context?.env as SwaggerEnv)?.SWAGGER_API_URL,
      SWAGGER_API_AUTH: (context?.env as SwaggerEnv)?.SWAGGER_API_AUTH,
      SHOPIFY_HANDLE: (context?.env as SwaggerEnv)?.SHOPIFY_HANDLE
    };

    const payload: SitemapFormData = {
      listing:'' // Fetch sitemap data for main
    };

    const result = await fetchSitemap(payload, swaggerEnv);

    if (!result.status) {
      return new Response('Not Found', { status: 404 });
    }

    // Return the XML to the browser
    return new Response(result.xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'max-age=3600',
      },
    });
  } catch (err) {
    console.log(`Internal Server Error: ${err}`);
    return new Response('Internal Server Error', { status: 500 });
  }
}
