/**
 * Query to fetch all Blogs and their associated Articles for sitemap generation.
 * Includes cursor-based pagination for the blogs collection.
 * * @param cursor - The pagination pointer for the next set of blogs.
 */

export const BLOGS_QUERY = `#graphql
  query sitemapBlogs($cursor: String) {
    blogs(first: 50, after: $cursor) {
      nodes {
        handle
        articles(first: 100) {
          nodes {
            handle
            publishedAt
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

/**
 * Query to fetch all standalone Shopify Pages for sitemap generation.
 * Uses cursor-based pagination to handle stores with a large number of static pages.
 * * @param after - The pagination pointer for the next set of pages.
 */
export const PAGES_QUERY = `#graphql
  query sitemapPages($after: String) {
    pages(first: 250, after: $after) {
      nodes {
        handle
        updatedAt
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;