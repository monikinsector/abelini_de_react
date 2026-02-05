import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import { fetchStaticSitemap, type ConfigEnv } from '~/services/sitemap.server';
import type {Storefront} from '@shopify/hydrogen';

export async function loader({context}: LoaderFunctionArgs) {
  const {storefront} = context as {storefront: Storefront};
  
  try {
    // Get base URL from environment variables
    const baseUrl = (context?.env as ConfigEnv)?.CONFIG_URL;

    // Call the service
    const sitemapXml = await fetchStaticSitemap(storefront, baseUrl);

    // Return the XML Response
    return new Response(sitemapXml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': `public, max-age=${60 * 60 * 24}` // 24hr cache
      },
    });
  } catch (error) {
    console.error('Static Sitemap Error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}