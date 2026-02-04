import { useLoaderData } from 'react-router';
import type { Route } from './+types/blog.$blogHandle.$articleHandle';
import { redirectIfHandleIsLocalized } from '~/lib/redirect';
import { ArticleContent } from '~/components/Blog/ArticleContent';
import { BlogCategories } from '~/components/Blog/BlogCategories';

export const meta: Route.MetaFunction = ({ data }: { data: Route.LoaderData }) => {
  return [{ title: `Abelini | ${data?.article.title ?? ''} article` }];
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
async function loadCriticalData({ context, request, params }: Route.LoaderArgs) {
  const { blogHandle, articleHandle } = params;

  if (!articleHandle || !blogHandle) {
    throw new Response('No article handle or blog handle found', { status: 404 });
  }

  const { country, language } = context.storefront.i18n;

  const [{ blog }, { blogs }] = await Promise.all([
    context.storefront.query(ARTICLE_QUERY, {
      variables: {
        blogHandle,
        articleHandle,
        country,
        language,
      },
    }),
    context.storefront.query(BLOGS_QUERY, {
      variables: {
        country,
        language,
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!blog?.articleByHandle) {
    throw new Response(null, { status: 404 });
  }

  redirectIfHandleIsLocalized(
    request,
    {
      handle: articleHandle,
      data: blog.articleByHandle,
    },
    {
      handle: blogHandle,
      data: blog,
    },
  );

  const article = blog.articleByHandle;

  return { article, blogs, blogHandle };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({ context }: Route.LoaderArgs) {
  return {};
}

export default function Article() {
  const { article, blogs, blogHandle } = useLoaderData<typeof loader>();

  return (
    <section>
      <div className="container-fluid px-4 lg:px-10 my-6">
        <div className="blogs">
          <h1 className="text-h2 font-bold text-primary mx-auto text-center my-6">
            {article ? `${article.title}` : 'Blog'}
          </h1>

          {/* Blog Categories */}
          {blogs && (
            <BlogCategories
              blogs={blogs}
              selectedBlogHandle={blogHandle || null}
            />
          )}

          {/* Article Section */}
          {article && (
            <ArticleContent article={article} />
          )}
        </div>
      </div>
    </section>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query BlogsHandle(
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

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog#field-blog-articlebyhandle
const ARTICLE_QUERY = `#graphql
  query ArticleHandle(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
        title
        contentHtml
        publishedAt
        author: authorV2 {
          name
        }
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
      }
    }
  }
` as const;
