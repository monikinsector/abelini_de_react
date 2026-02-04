import {Link} from 'react-router';
import type {BlogsQuery} from 'storefrontapi.generated';
import {Image} from '@shopify/hydrogen';

type BlogNode = BlogsQuery['blogs']['nodes'][0];

interface BlogCategoriesProps {
  blogs: BlogsQuery['blogs'];
  selectedBlogHandle?: string | null;
}

/**
 * Blog Categories Component
 * Displays all blog categories with an "All Articles" option
 */
export function BlogCategories({
  blogs,
  selectedBlogHandle,
}: Readonly<BlogCategoriesProps>) {
  const blog_order = ['jewellery-inspirations', 'wedding-and-proposal', 'jewellery-guides-advice', 'jewellery-trends-and-ideas'];

  return (
    <div className="container-fluid">
      <div className="flex justify-start lg:justify-center px-4 lg:px-16">
        {/* Show all blogs without pagination to avoid conflicts with articles pagination */}
        <div className="flex items-center py-4">

         
        {blogs?.nodes
        ?.slice()
        ?.filter((blog: BlogNode) => blog.handle !== 'customer-story')
        .sort(
          (a, b) =>
                blog_order.indexOf(a.handle) - blog_order.indexOf(b.handle)
            )
        .map((blog: BlogNode) => (
          <Link
            key={blog.handle}
            prefetch="intent"
            to={`/blog/${blog.handle}`}
            className={`lg:px-6 lg:mx-6 mx-3 flex flex-col items-center text-center ${
              selectedBlogHandle === blog.handle ? 'active' : ''
            }`}
          >
            <Image
              src={blog?.metafield?.reference?.image?.url}
              alt={blog.title}
              height={30}
              width={30}
            />
            <p className='lg:w-auto w-[80px] font-bold uppercase lg:text-p-12 text-p-10 lg:leading-p-12 leading-p-10'>{blog.title}</p>
          </Link>
        ))}
        </div>
      </div>
    </div>
  );
}
