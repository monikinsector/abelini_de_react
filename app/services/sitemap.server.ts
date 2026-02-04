import { BLOGS_QUERY, PAGES_QUERY } from '~/graphql/sitemap/Sitemap';

export interface SwaggerEnv {
    SWAGGER_API_URL: string;
    SWAGGER_API_AUTH: string;
    SHOPIFY_HANDLE: string;
}

export interface ConfigEnv {
    CONFIG_URL: string;
}

// Define the structure of the data coming from the React Form
export interface SitemapFormData {
    listing: string;
}

// Define the clean response you want to send back to the UI
export interface SitemapAPIResponse {
    status: boolean;
    xml: string;
}

/**
 * Service to handle Sitemap
 */
export async function fetchSitemap(
    payload: SitemapFormData,
    swaggerEnv: SwaggerEnv
): Promise<SitemapAPIResponse> {
    try {
        const API_URL = `${swaggerEnv?.SWAGGER_API_URL}api/sitemap_xml.php`;
        const API_TOKEN = `${swaggerEnv?.SWAGGER_API_AUTH}`;
        const SHOPIFY_HANDLE = `${swaggerEnv?.SHOPIFY_HANDLE}`;

        const listing = `${payload?.listing}`;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Accept': '*/*',
                'Authorization': `Bearer ${API_TOKEN}`,
            },
            body: JSON.stringify({
                handle: SHOPIFY_HANDLE,
                listing: listing
            }),
        });
        
        if (!response.ok) {
            throw new Error(`Failed to fetch sitemap: ${response.status} ${response.statusText}`);
        }

        // Type assertion here
        const data = (await response.json()) as SitemapAPIResponse;

        return data;
    } catch (error) {
        console.error('ERP API Error:', error);
        return { status: false, xml: '' };
    }
}

/**
 * Service to handle Sitemap
 */
export async function fetchImageSitemap(
    swaggerEnv: SwaggerEnv
): Promise<SitemapAPIResponse> {
    try {
        const API_URL = `${swaggerEnv?.SWAGGER_API_URL}api/sitemap_image_xml.php`;
        const API_TOKEN = `${swaggerEnv?.SWAGGER_API_AUTH}`;
        const SHOPIFY_HANDLE = `${swaggerEnv?.SHOPIFY_HANDLE}`;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Accept': '*/*',
                'Authorization': `Bearer ${API_TOKEN}`,
            },
            body: JSON.stringify({
                handle: SHOPIFY_HANDLE
            }),
        });
        
        if (!response.ok) {
            throw new Error(`Failed to fetch sitemap: ${response.status} ${response.statusText}`);
        }

        // Type assertion here
        const data = (await response.json()) as SitemapAPIResponse;

        return data;
    } catch (error) {
        console.error('ERP API Error:', error);
        return { status: false, xml: '' };
    }
}

/**
 * Service to handle Shopify Blog Sitemap
 */
export async function fetchBlogSitemap(
    storefront: any,
    baseUrl: string
): Promise<string> {
    let allBlogs: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    // --- Fetch ALL Blogs ---
    while (hasNextPage) {
        const { blogs }: any = await storefront.query(BLOGS_QUERY, {
            variables: { cursor },
        });

        allBlogs.push(...blogs.nodes);
        hasNextPage = blogs.pageInfo.hasNextPage;
        cursor = blogs.pageInfo.endCursor;
    }

    // Generate XML ---
    const urls = allBlogs.flatMap((blog) => {
        if (blog.handle === 'customer-story') return '';

        return blog.articles.nodes.map((article: any) => `
        <url>
            <loc>${baseUrl}/blog/${article.handle}</loc>
            <changefreq>hourly</changefreq>
            <priority>0.6</priority>
        </url>`).join('');
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>${baseUrl}/blog</loc>
        <changefreq>hourly</changefreq>
        <priority>0.6</priority>
      </url>
      ${urls}
    </urlset>`;
}

/**
 * Service to handle Shopify Pages Sitemap
 */
export async function fetchStaticSitemap(
    storefront: any,
    baseUrl: string
): Promise<string> {
    let allPages: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    // --- Loop until all pages are fetched ---
    while (hasNextPage) {
        const { pages }: any = await storefront.query(PAGES_QUERY, {
            variables: { after: cursor },
        });

        allPages.push(...pages.nodes);
        
        hasNextPage = pages.pageInfo.hasNextPage;
        cursor = pages.pageInfo.endCursor;
    }

    // --- Map to XML ---
    
    const urls = allPages
        .map((page) => `
      <url>
        <loc>${baseUrl}/${page.handle}</loc>
        <changefreq>monthly</changefreq>
        <priority>0.6</priority>
      </url>`)
        .join('');

    // --- Construct final XML ---
    return `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      ${urls}
    </urlset>`;
}