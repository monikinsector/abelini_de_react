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

// Shared pagination info used across all Shopify API queries
interface PageInfo {
    hasNextPage: boolean;
    endCursor: string | null;
}

// Represents a single blog article
interface Article {
    handle: string;
}

// Represents a blog with its articles
interface Blog {
    handle: string;
    articles: {
        nodes: Article[]; // List of articles in this blog
    };
}

// Response structure for fetching blogs from Shopify Storefront API
interface BlogsQueryResponse {
    blogs: {
        nodes: Blog[]; // Array of blogs
        pageInfo: PageInfo; // Pagination information
    };
}

// Represents a single static page
interface Page {
    handle: string; 
}

// Response structure for fetching pages from Shopify Storefront API
interface PagesQueryResponse {
    pages: {
        nodes: Page[]; // Array of pages
        pageInfo: PageInfo; // Pagination information
    };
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
    storefront: { query: (query: string, options: { variables: { cursor: string | null } }) => Promise<BlogsQueryResponse> },
    baseUrl: string
): Promise<string> {
    const allBlogs: Blog[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    // --- Fetch ALL Blogs ---
    while (hasNextPage) {
        const { blogs }: BlogsQueryResponse = await storefront.query(BLOGS_QUERY, {
            variables: { cursor },
        });

        allBlogs.push(...blogs.nodes);
        hasNextPage = blogs.pageInfo.hasNextPage;
        cursor = blogs.pageInfo.endCursor;
    }

    // --- Generate XML ---
    const urls = allBlogs
        .flatMap((blog) => {
            if (blog.handle === 'customer-story') return [];

            return blog.articles.nodes.map((article) => `
        <url>
            <loc>${baseUrl}/blog/${article.handle}</loc>
            <changefreq>hourly</changefreq>
            <priority>0.6</priority>
        </url>`);
        })
        .join('');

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
    storefront: { query: (query: string, options: { variables: { after: string | null } }) => Promise<PagesQueryResponse> },
    baseUrl: string
): Promise<string> {
    const allPages: Page[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    // --- Loop until all pages are fetched ---
    while (hasNextPage) {
        const { pages }: PagesQueryResponse = await storefront.query(PAGES_QUERY, {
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