import Breadcrumb, { type BreadcrumbItem } from '~/components/Information/InformationBreadcrumb';
import { textInformation } from './Data/information.data';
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
      {label: textInformation.breadcrumb_home, href: '/'},
      {label: title, href: `/information/${title}`},
    ];
  return (
   <div className="page">
      <Breadcrumb items={breadcrumbItems} />
      <main dangerouslySetInnerHTML={{__html: body}} />
    </div>
  );
}
