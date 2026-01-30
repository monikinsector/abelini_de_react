import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';

/**
 * Article Item Component
 * Displays individual article with image, title, and published date
 */

function stripHtml(html) {
  if (!html) return ''; // handle null/undefined
  return html.replace(/<[^>]+>/g, '');
}

export function ArticleItem({
  article,
  loading,
}: Readonly<{
  article: ArticleItemFragment;
  loading?: HTMLImageElement['loading'];
}>) {
  const plainText = stripHtml(article.summary || '');
  const imageUrl = article?.metafield?.reference?.image?.url || article.image?.url;
  const publishedDate = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.date.value));  

  return (
    <div className="col-span-1 flex justify-center" key={article.id}>
      <Link to={`/blog/${article.handle}`}>
        {article.image && (
          <div className="mb-4">
            <Image
              src={imageUrl}
              alt={article.title}
              width={400}
              height={400}
            />
          </div>
        )}
        <p className='text-secondary text-p-10 text-center tracking-wider'>{publishedDate}</p>
        <h3 className='text-center uppercase font-bold tracking-wider'>{article.title}</h3>
        <p className='text-secondary text-p-12 text-center lg:mb-0 mb-2 line-clamp-2'>{plainText}</p>
      </Link>
    </div>
  );
}
