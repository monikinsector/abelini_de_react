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

  return (
    <div className="page">
      <header>
        <h1>{title}</h1>
      </header>
      <main dangerouslySetInnerHTML={{__html: body}} />
    </div>
  );
}
