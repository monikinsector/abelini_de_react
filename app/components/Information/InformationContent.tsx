import { useEffect, useRef } from 'react';
import Breadcrumb, { type BreadcrumbItem } from '~/components/Information/InformationBreadcrumb';
import { textInformation } from './Data/information.data';

interface InformationContentProps {
  page: {
    title: string;
    handle?: string;
    body: string;
  };
}

/**
 * Page Content Component
 * Displays the page title and body content from Shopify.
 * Handles in-page anchor clicks for TOC and closes mobile dropdown after selection.
 */
export function InformationContent({page}: Readonly<InformationContentProps>) {
  const { title, handle, body } = page;
  const bodyRef = useRef<HTMLDivElement>(null);

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: textInformation.breadcrumb_home, href: '/' },
    { label: title, href: handle ? `/information/${handle}` : '#' },
  ];

  useEffect(() => {
    const container = bodyRef.current;
    if (!container || !body) return;

    function handleTocLink(e: Event) {
      const targetEl = e.target as Element;
      const link = targetEl.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const id = href.slice(1);
      const section = document.getElementById(id);
      if (section) {
        e.preventDefault();
        e.stopPropagation();
        // Use 'auto' for reliable scroll on mobile (smooth can fail on iOS)
        section.scrollIntoView({ behavior: 'auto', block: 'start' });
      }

      // Close mobile TABLE OF CONTENTS dropdown after selecting a link
      const details = bodyRef.current?.querySelector('details.information-toc-dropdown');
      if (details) {
        details.removeAttribute('open');
      }
    }

    container.addEventListener('click', handleTocLink, true);
    container.addEventListener('touchend', handleTocLink, { capture: true, passive: false });
    return () => {
      container.removeEventListener('click', handleTocLink, true);
      container.removeEventListener('touchend', handleTocLink, true);
    };
  }, [body]);

  return (
    <div className="page">
      <Breadcrumb items={breadcrumbItems} />
      <section className="flex justify-center">
        <div className="px-4 lg:px-10 my-6">
          <div
            ref={bodyRef}
            className="information-page-body"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>
      </section>
    </div>
  );
}
