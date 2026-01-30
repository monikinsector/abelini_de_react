import {useLoaderData} from 'react-router';
import type {Route} from './+types/blog.$slug';
import {getPaginationVariables} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {ArticleContent} from '~/components/Blog/ArticleContent';
import {BlogCategories} from '~/components/Blog/BlogCategories';
import {BlogPaginatedResourceSection} from '~/components/Blog/BlogPaginatedResourceSection';
import {ArticleItem} from '~/components/Blog/ArticleItem';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import Breadcrumb,{ type BreadcrumbItem } from '~/components/Blog/BlogBreadcrumb';
import { breadcrumbs } from '~/components/Category/Data/category.data';

export const meta: Route.MetaFunction = ({data}: {data: Route.LoaderData}) => {
  if (!data) return [{title: 'Abelini | Blog'}];
  if (data.type === 'article') {
    return [{title: `Abelini | ${data.article.title ?? ''} article`}];
  }
  return [{title: `Abelini | ${data.selectedBlog?.title ?? 'Blog'}`}];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

/**
 * Resolves /blog/:slug to either an article (by searching all blogs) or a blog category.
 * 1. Try to find an article with handle === slug across all blogs.
 * 2. Else try to find a blog with handle === slug (category page).
 * 3. Else 404.
 */
async function loadCriticalData({context, request, params,}: Route.LoaderArgs) {
  const slug = params.slug;
  if (!slug) {
    throw new Response(null, {status: 404});
  }

  const {country, language} = context.storefront.i18n;

  // 1. Try article: get all blog handles, then query each blog for articleByHandle(slug)
  const {blogs: blogsConnection} = await context.storefront.query(
    BLOGS_HANDLES_QUERY,
    {variables: {country, language}},
  );
  const blogHandles = blogsConnection?.nodes?.map((node) => node.handle) ?? [];

  const articleResults = await Promise.all(
    blogHandles.map((blogHandle) =>
      context.storefront.query(ARTICLE_QUERY, {
        variables: {
          blogHandle,
          articleHandle: slug,
          country,
          language,
        },
      }),
    ),
  );

  const articleMatchIndex = articleResults.findIndex(
    (r) => r?.blog?.articleByHandle != null,
  );

  if (articleMatchIndex >= 0) {
    const {blog} = articleResults[articleMatchIndex];
    const article = blog!.articleByHandle!;
    let relatedArticles = [];

    if(article.relatedArticles?.value){
      try {
        const rawIds = JSON.parse(article.relatedArticles.value);

        // Map the raw numbers/short IDs to full Shopify GIDs
        const ids = rawIds.map((id: string | number) => {
          // If it's already a GID, leave it. If not, append the prefix.
          return id.toString().startsWith('gid://') 
            ? id 
            : `gid://shopify/Article/${id}`;
        });

        const {nodes} = await context.storefront.query(RELATED_ARTICLES_DETAILS_QUERY, {
          variables: {
            ids,
            country,
            language,
          },
        });

        relatedArticles = nodes;
      } catch (error) {
        console.error('Error parsing related articles:', error);
      }
    }
    const blogHandle = blog!.handle;

    // Fetch full blogs list for BlogCategories
    const {blogs} = await context.storefront.query(BLOGS_QUERY, {
      variables: {country, language},
    });

    redirectIfHandleIsLocalized(
      request,
      {handle: slug, data: article},
      {handle: blogHandle, data: blog!},
    );

    return {
      type: 'article' as const,
      article,
      blogs,
      blogHandle,
      relatedArticles
    };
  }

  // 2. Try blog category: blog(handle: slug)
  const paginationVariables = getPaginationVariables(request, {pageBy: 24});
  
  const [{blogs}, {blog}] = await Promise.all([
    context.storefront.query(BLOGS_QUERY, {
      variables: {
        country: paginationVariables.country,
        language: paginationVariables.language,
      },
    }),
    context.storefront.query(BLOG_ARTICLES_QUERY, {
      variables: {
        ...paginationVariables,
        blogHandle: slug,
      },
    }),
  ]);

  if (blog?.articles) {
    return {
      type: 'blog' as const,
      blogs,
      articles: blog.articles,
      selectedBlog: blog,
    };
  }

  // 3. Not found
  throw new Response(null, {status: 404});
}

function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function BlogSlugPage() {
  const data = useLoaderData<typeof loader>();

  if (data.type === 'article') {
    const {article, blogs, blogHandle,relatedArticles} = data;
    console.log('as',data)
    const breadcrumbItems: BreadcrumbItem[] = [
    {label: 'Home', href: '/'},
    {label: article.title, href: `/blog/${blogHandle}/${article.handle}`},
  ]; 
    return (
      <>
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbItems} />
        <section className='border-t-1 border-t-gray-300'>
          {/* Blog Categories */}
          {blogs && (
            <BlogCategories
              blogs={blogs}
              selectedBlogHandle={blogHandle || null}
            />
          )}          
        </section>
        <section className='border-t-1 border-t-gray-300 p-0'>
          <div className="container-fluid">
             {article && <ArticleContent article={article} relatedArticles={relatedArticles}/>}

          </div>
        </section>

      </>
      // <section>
      //   <div className="container-fluid px-4 lg:px-10 my-6">
      //     <div className="blogs">
      //       <h1 className="text-h2 font-bold text-primary mx-auto text-center my-6">
      //         {article?.title ?? 'Blog'}
      //       </h1>
      //       {blogs && (
      //         <BlogCategories
      //           blogs={blogs}
      //           selectedBlogHandle={blogHandle ?? null}
      //         />
      //       )}
      //       {article && <ArticleContent article={article} />}
      //     </div>
      //   </div>
      // </section>
    );
  }

  const {blogs, articles, selectedBlog} = data;
  const breadcrumbItems: BreadcrumbItem[] = [
    {label: 'Home', href: '/'},
    {label: selectedBlog.title, href: `/blog/${selectedBlog.handle}`},
  ];
  return (
    <>
      <Breadcrumb items={breadcrumbItems} />
      <section className='border-t-1 border-t-gray-300'>
        {/* Blog Categories */}
        <BlogCategories
          blogs={blogs}
          selectedBlogHandle={null}
        />
      </section>
      <section className='border-t-1 border-t-gray-300'>        
        <h1 className="lg:text-h2 text-h2-m text-primary uppercase mx-auto text-center my-6">
          {selectedBlog ? `${selectedBlog.title}` : 'Blog'}
        </h1>
      </section>
      <section className='lg:py-7 bg-bg-secondary'>
        <div className="container flex items-center flex-col mx-auto">
            {/* Articles Section */}
            {articles && (
                <div className=" lg:pl-6 pl-4 lg:pr-6 pr-4 max-w-7xl mx-auto">
                  <BlogPaginatedResourceSection<ArticleItemFragment>
                    connection={articles}
                  >
                    {({node: article, index}) => (
                      <ArticleItem
                        article={article}
                        key={article.id}
                        loading={index < 4 ? 'eager' : 'lazy'}
                      />
                    )}
                  </BlogPaginatedResourceSection>
                </div>
            )}
        </div>
      </section>
    </>
    // <section>
    //   <div className="container-fluid px-4 lg:px-10 my-6">
    //     <div className="blogs">
    //       <h1 className="text-h2 font-bold text-primary mx-auto text-center my-6">
    //         {selectedBlog?.title ?? 'Abelini Blog'}
    //       </h1>
    //       {blogs && (
    //         <BlogCategories
    //           blogs={blogs}
    //           selectedBlogHandle={selectedBlog?.handle ?? null}
    //         />
    //       )}
    //       {articles && (
    //         <div className="articles-section">
    //           <div className="articles-grid grid grid-cols-2 lg:grid-cols-4">
    //             <PaginatedResourceSection<ArticleItemFragment>
    //               connection={articles}
    //             >
    //               {({node: article, index}) => (
    //                 <ArticleItem
    //                   article={article}
    //                   key={article.id}
    //                   loading={index < 4 ? 'eager' : 'lazy'}
    //                 />
    //               )}
    //             </PaginatedResourceSection>
    //           </div>
    //         </div>
    //       )}
    //     </div>
    //   </div>
    // </section>
  );
}

// Queries: blogs list (handles only for article lookup)
const BLOGS_HANDLES_QUERY = `#graphql
  query BlogsHandles(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blogs(first: 250) {
      nodes {
        handle
      }
    }
  }
` as const;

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

      }
    }
  }
` as const;

const ARTICLE_QUERY = `#graphql
  query Article(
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
        summary: excerptHtml
        relatedArticles: metafield(namespace:"custom", key:"related_articles") {
          value 
        }
        publishedAt
      }
    }
  }
` as const;

const BLOG_ARTICLES_QUERY = `#graphql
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
        }
      }
    }
    summary: excerptHtml
    publishedAt
    title
    blog {
      handle
    }
  }
` as const;

const RELATED_ARTICLES_DETAILS_QUERY = `#graphql
  query GetRelatedArticles($ids: [ID!]!, $country: CountryCode, $language: LanguageCode) 
  @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      ... on Article {
        id
        title
        handle
        thumbnailImage: metafield(namespace: "custom", key: "thumbnail_image") {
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
` as const;
