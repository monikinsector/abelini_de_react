import Breadcrumb, { type BreadcrumbItem } from '~/components/Information/InformationBreadcrumb';

interface InformationContentProps {
  page: {
    title: string;
    body: string;
  };
}

/**
 * Page Content Component
 * Displays the page title and body content from Shopify
 */
export function InformationContent({page}: Readonly<InformationContentProps>) {
  const {title, body} = page;
  const breadcrumbItems: BreadcrumbItem[] = [
      {label: 'Home', href: '/'},
      {label: title, href: `/blog/${title}`},
    ];
  return (
  //  <>
   <div className="page">
      <Breadcrumb items={breadcrumbItems} />
      <main dangerouslySetInnerHTML={{__html: body}} />
    </div>
  );
}
