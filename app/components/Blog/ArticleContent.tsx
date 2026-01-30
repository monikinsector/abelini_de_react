import {Image} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {Link} from 'react-router';

interface RelatedArticle {
  id: string;
  title: string;
  handle: string;
  thumbnailImage?: {
    reference?: {
      image?: {
        url: string;
        altText?: string;
        width: number;
        height: number;
      }
    }
  }
}
interface ArticleContentProps {
  article: ArticleItemFragment & {
    contentHtml: string;
    publishedAt: string;
  };
  relatedArticles: RelatedArticle[];

}

/**
 * Article Content Component
 * Displays the full article content with title, image, and body
 */
export function ArticleContent({article,relatedArticles}: Readonly<ArticleContentProps>) {
  // const {title, image, contentHtml, author, publishedAt} = article;

  // const publishedDate = new Intl.DateTimeFormat('en-US', {
  //   year: 'numeric',
  //   month: 'long',
  //   day: 'numeric',
  // }).format(new Date(publishedAt));
  console.log('sas',relatedArticles);
  const {title, image, contentHtml} = article;
  const authorFields = article?.authorMeta?.reference?.fields || [];
  const authorImage = article?.authorMeta?.reference?.profileImage?.reference.image.url || [];
  const authordetails = Object.fromEntries(authorFields.map(f => [f.key, f.value]));
  const parsedContent = JSON.parse(authordetails.content);
  const authorContent = parsedContent?.children?.[0]?.children?.[0]?.value;

    // Extract quicklinks safely
  const rawQuicklinks = article?.quicklinks?.value;

  //  Parse the JSON string
  const parsedQuicklinks = typeof rawQuicklinks === 'string' ? JSON.parse(rawQuicklinks) : rawQuicklinks;

  // Extract links from Shopify rich text for quicklinks
  const quicklinks =
    parsedQuicklinks?.children
      ?.find((node: any) => node.type === 'list')
      ?.children?.map((listItem: any) => {
        const linkNode = listItem.children?.find(
          (child: any) => child.type === 'link'
        );

        if (!linkNode) return null;

        return {
          text: linkNode.children?.[0]?.value?.replace(/^-\s*/, ''),
          url: linkNode.url,
        };
      })
      .filter(Boolean) ?? [];
  return (
    <>
    <div className="grid grid-cols-1 lg:grid-cols-2 bg-bg-secondary">

    <div className="flex items-center order-2 lg:order-1 p-4 lg:p-0">
      <div className="w-full text-left">

        <h1 className="text-2xl lg:text-3xl font-semibold text-primary uppercase pl-3">
          {title}
        </h1>

        <p className="text-sm capitalize text-secondary mt-2 px-4">
          {article.date?.value &&
            new Date(article.date.value).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}{' '}
          By{' '}
          <span>
            {article.authorMeta?.reference?.fields.find(
              (f) => f.key === 'name'
            )?.value}
          </span>
        </p>

        {/* QUICKLINKS */}
        <div className="mt-4 pl-3">
          <h2 className="text-lg font-bold text-primary mb-2">
            Quicklinks
          </h2>

          <ul className="space-y-2">
           {quicklinks.map((item, index) => (
              <li key={index}>
                <a
                  href={`#${item.url.replace('scroll:', '')}`}
                  className="text-primary hover:underline"
                >
                  – {item.text}
                </a>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>

    {/* RIGHT IMAGE */}
    <div className="order-1 lg:order-2 lg:p-0 pl-4 pr-4">
      {image && (
        <Image data={image} width={800} height={400} loading="eager"
        />
      )}
    </div>

  </div>

      <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
      <div className="w-full lg:w-9/12 mx-auto">
         <hr className="border-t-2 border-[#ef9000] pt-6" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-8 lg:flex-row lg:items-start">
        <div className="lg:w-1/3 w-1/2">
          <Image src={authorImage} alt="blog author" width={300} className="rounded-full" loading="lazy" />
        </div>

        <div className="text-left">
          <p className="pb-3 text-p-14 font-bold">
            Article written by {authordetails.name}
          </p>

          <p className="mb-3 text-p-14">
            <Link
              to="/authors/about-nilesh-rakholia"
              className="text-secondary underline"
            >
              {authordetails.name}
            </Link>{" "}
            {authorContent}
          </p>
        </div>
      </div>
      <div className="lg:mt-16 mt-4 flex justify-center mb-8">
        <div className="flex items-center gap-15">

          <Link
            to={`https://www.facebook.com/sharer/sharer.php?u/https://www.abelini.com/blog/=${article.handle}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on Facebook"
            className="text-black hover:opacity-70 transition-opacity"
          >
            <Image src='/assets/images/icons/facebook.svg' height={22} width={22}/>
          </Link>

          <Link
            to={`https://www.pinterest.com/pin/create/bookmarklet/?url=https://www.abelini.com/blog/=${article.handle}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on Pinterest"
            className="text-black hover:opacity-70 transition-opacity"
          >
            <Image src='/assets/images/icons/pinterest.svg' height={22} width={22}/>
          </Link>

          <Link
            to={`https://web.whatsapp.com/send/?text=https://www.abelini.com/blog/=${article.handle}}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on Whatsapp"
            className="text-black hover:opacity-70 transition-opacity"
          >
            <Image src='/assets/images/icons/whatsapp.svg' height={22} width={22}/>
          </Link>


        </div>
      </div>

      <div className="justify-center m-0">
        <h3 className="text-center w-full mb-4">You May Also Like To Read These</h3>
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full justify-center">
        {relatedArticles.map((item) => {
          const relatedImage = item.thumbnailImage?.reference?.image;
          return (
            <Link
              to={`https://www.abelini.com/blog/${item.handle}`}
              key={item.id}
              className="text-center"
            >
              {relatedImage && (
                <Image src={relatedImage.url} alt={relatedImage.altText || item.title} width={300} height={300} loading="lazy" className="mx-auto" />
              )}
              <h3 className="mt-3 pb-5 text-p-14">{item.title}</h3>
            </Link>
          );
        })}
      </div>

      </div>
    
    </>
    // <div className="article my-6">
    //   <h1>
    //     {title}
    //     <div>
    //       <time dateTime={publishedAt}>{publishedDate}</time> &middot;{' '}
    //       <address>{author?.name}</address>
    //     </div>
    //   </h1>

    //   {image && <Image data={image} sizes="90vw" loading="eager" />}
    //   <div
    //     dangerouslySetInnerHTML={{__html: contentHtml}}
    //     className="article"
    //   />
    // </div>
  );
}
