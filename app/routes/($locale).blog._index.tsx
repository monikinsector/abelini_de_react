import { useLoaderData } from 'react-router';
import type { Route } from './+types/blog._index';
import { getPaginationVariables } from '@shopify/hydrogen';
import { PaginatedResourceSection } from '~/components/PaginatedResourceSection';
import type { BlogsQuery, ArticleItemFragment } from 'storefrontapi.generated';
import { BlogCategories } from '~/components/Blog/BlogCategories';
import { ArticleItem } from '~/components/Blog/ArticleItem';
import Breadcrumb, { type BreadcrumbItem } from '~/components/Blog/BlogBreadcrumb';
import { BlogPaginatedResourceSection } from '~/components/Blog/BlogPaginatedResourceSection';
import { textBlog } from '~/components/Blog/Data/blog.data';
type BlogNode = BlogsQuery['blogs']['nodes'][0];

export const meta: Route.MetaFunction = () => {
  return [{ title: `Abelini | Blogs` }];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return { ...deferredData, ...criticalData };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({ context, request }: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  const [{ blogs }, { articles }] = await Promise.all([
    context.storefront.query(BLOGS_QUERY, {
      variables: {
        country: paginationVariables.country,
        language: paginationVariables.language,
      },
    }),
    context.storefront.query(ALL_ARTICLES_QUERY, {
      variables: {
        ...paginationVariables,
      },
    }),
  ]);

  // 🔽 SORT BY custom.date DESC
  const sortedArticles = {
    ...articles,
    nodes: [...articles.nodes].sort((a, b) => {
      const dateA = new Date(a.date?.value ?? 0).getTime();
      const dateB = new Date(b.date?.value ?? 0).getTime();
      return dateB - dateA;
    }),
  };

  return { blogs, articles : sortedArticles};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({ context }: Route.LoaderArgs) {
  return {};
}

export default function Blogs() {
  const { blogs, articles } = useLoaderData<typeof loader>();
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: textBlog.breadcrumb_home, href: '/' },
    { label: textBlog.breadcrumb_blog, href: '/blog' },
  ];
  return (
    <>
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />
      <section className='border-t-1 border-t-gray-300'>
        {/* Blog Categories */}
        <BlogCategories
          blogs={blogs}
          selectedBlogHandle={null}
        />
      </section>
      <section className='border-t-1 border-t-gray-300'>
        <h1 className="lg:text-h2 text-h2-m text-primary mx-auto text-center my-6">{textBlog.blog_title}</h1>
      </section>

      {/* Articles Section */}
      <section className='lg:py-7 bg-bg-secondary'>
        <div className="container flex items-center flex-col mx-auto">
          {articles && (
            <div className=" lg:pl-6 pl-4 lg:pr-6 pr-4 max-w-7xl mx-auto">
              <BlogPaginatedResourceSection<ArticleItemFragment>
                connection={articles}
              >
                {({ node: article, index }) => (
                  <ArticleItem
                    key={article.id}
                    article={article}
                    loading={index < 4 ? 'eager' : 'lazy'}
                  />
                )}
              </BlogPaginatedResourceSection>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query BlogsIndex(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blogs(first: 250) {
      nodes {
        title
        handle
        metafield(namespace: "custom", key: "icon") {
          reference {
            ... on MediaImage {
              image {
                url
                altText
                width
                height
              }
            }
          }
        }
        seo {
          title
          description
        }
      }
    }
  }
` as const;


// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog

const ALL_ARTICLES_QUERY = `#graphql
  query AllArticles(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    articles: search(
      query: "*",
      types: [ARTICLE],
      first: $first,
      last: $last,
      after: $endCursor,
      before: $startCursor
    ) {
      nodes {
        ...on Article {
          ...ArticleItemIndex
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        endCursor
        startCursor
      }
    }
  }
  fragment ArticleItemIndex on Article {
    author: authorV2 {
      name
    }
    contentHtml
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    metafield(namespace: "custom", key: "thumbnail_image") {
      reference {
        ... on MediaImage {
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
    date: metafield(namespace: "custom", key: "date") {
      type
      value
    }
   authorMeta: metafield(namespace: "custom", key: "author_details") {
      reference {
        ... on Metaobject {
          id
          type
          fields {
            key
            value
          }
          profileImage: field(key: "profile_image") {
            reference {
              ... on MediaImage {
                image {
                  url
                  altText
                  width
                  height
                }
              }
            }
          }
        }
      }
    }
    summary: excerpt
    publishedAt
    title
    blog {
      handle
    }
  }
` as const;
