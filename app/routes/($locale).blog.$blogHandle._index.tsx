import {data, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/blog.$blogHandle._index';
import {getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import type {BlogsQuery, ArticleItemFragment} from 'storefrontapi.generated';
import {BlogCategories} from '~/components/Blog/BlogCategories';
import {ArticleItem} from '~/components/Blog/ArticleItem';

type BlogNode = BlogsQuery['blogs']['nodes'][0];

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

export const meta: Route.MetaFunction = ({data}: {data: Route.LoaderData}) => {
  return [{title: `Abelini | ${data?.selectedBlog?.title || 'Blog'}`}];
};

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(request, {pageBy: 24,});

  if (!params?.blogHandle) {
    throw new Response('Blog not found', {status: 404});
  }

  const [{blogs}, {blog}] = await Promise.all([
    context.storefront.query(BLOGS_QUERY, {
      variables: {
        country: paginationVariables.country,
        language: paginationVariables.language,
      },
    }),
    context.storefront.query(ALL_ARTICLES_QUERY, {
      variables: {
        ...paginationVariables,
        blogHandle: params.blogHandle,
      },
    }),
  ]);

  if (!blog?.articles) {
    throw new Response('Not found', {status: 404});
  }

  return {blogs, articles: blog.articles, selectedBlog: blog};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Blogs() {
  const {blogs, articles, selectedBlog} = useLoaderData<typeof loader>();

  return (
    <section>
      <div className="container-fluid px-4 lg:px-10 my-6">
        <div className="blogs">
          <h1 className="text-h2 font-bold text-primary mx-auto text-center my-6">
            {selectedBlog ? `${selectedBlog.title}` : 'Blog'}
          </h1>

          {/* Blog Categories */}
          <BlogCategories
            blogs={blogs}
            selectedBlogHandle={selectedBlog?.handle}
          />

          {/* Articles Section */}
          {articles && (
            <div className="articles-section">
              <div className="articles-grid grid grid-cols-2 lg:grid-cols-4">
                <PaginatedResourceSection<ArticleItemFragment>
                  connection={articles}
                >
                  {({node: article, index}) => (
                    <ArticleItem
                      article={article}
                      key={article.id}
                      loading={index < 4 ? 'eager' : 'lazy'}
                    />
                  )}
                </PaginatedResourceSection>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query Blogs(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blogs(first: 250) {
      nodes {
        title
        handle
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
  query Blog(
    $country: CountryCode
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    blog(handle: $blogHandle) {
      title
      handle
      seo {
        title
        description
      }
      articles(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          hasNextPage
          endCursor
          startCursor
        }

      }
    }
  }
  fragment ArticleItem on Article {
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
    publishedAt
    title
    blog {
      handle
    }
  }
` as const;
