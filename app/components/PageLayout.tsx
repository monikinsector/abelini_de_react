import {Await, Link} from 'react-router';
import {Suspense, useId} from 'react';
import type {
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Layout/Footer';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import SaleBar from './Layout/Sale';
import FeatureHeader from './Layout/FeatureHeader';
import Header from './Layout/Header';
import MenuHeader from './Layout/MenuHeader';

interface MetafieldTypes {
  [key: string]: string;
}

interface HeroBannerTypes {
  [key: string]: string | {
    url: string;
    altText: string;
  };
}

interface PageLayoutProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
  children?: React.ReactNode;
  heroBanner: HeroBannerTypes;
  metafields: MetafieldTypes;
}

export interface FixedTextFormat {
  key: string;
  value: string;
}

export function PageLayout({
  heroBanner,
  metafields,
  children = null,
  footer,
  header,
  publicStoreDomain,
}: PageLayoutProps) {
  // Guard against null/undefined from root loader (e.g. on Oxygen when data shape differs)
  const safeMetafields = metafields ?? {};
  const safeHeroBanner = heroBanner ?? {};
  const returnSpecificData = (type: object, key: string): string | {
    url: string;
    altText: string;
  } => {
    if (type == null || typeof type !== 'object') return '';
    return (type[key as keyof typeof type] as string) ?? '';
  };
  return (
    <Aside.Provider>
      <SaleBar text={returnSpecificData(safeMetafields, 'announcement_bar_text_desktop') as string} saleEndTime={returnSpecificData(safeHeroBanner, 'sale_finish_time') as string} link={returnSpecificData(safeMetafields, 'announcement_bar_link') as string}/>

      <FeatureHeader trustpilotText={returnSpecificData(safeMetafields, 'trustpilot_text') as string}/>
      <Header globalPhone={returnSpecificData(safeMetafields, 'global_phone') as string}/>
      <MenuHeader globalPhone={returnSpecificData(safeMetafields, 'global_phone') as string}/>

      <main>{children}</main>
      <Footer footer={footer} />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="CART">
      <Suspense fallback={<p>Loading cart ...</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="SEARCH">
      <div className="predictive-search">
        <br />
        <SearchFormPredictive>
          {({fetchResults, goToSearch, inputRef}) => (
            <>
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Search"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
              />
              &nbsp;
              <button onClick={goToSearch}>Search</button>
            </>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (state === 'loading' && term.current) {
              return <div>Loading...</div>;
            }

            if (!total) {
              return <SearchResultsPredictive.Empty term={term} />;
            }

            return (
              <>
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                  >
                    <p>
                      View all results for <q>{term.current}</q>
                      &nbsp; →
                    </p>
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

function MobileMenuAside({
  header,
  publicStoreDomain,
}: {
  header: PageLayoutProps['header'];
  publicStoreDomain: PageLayoutProps['publicStoreDomain'];
}) {
  return (
    header?.menu &&
    header?.shop?.primaryDomain?.url ? (
      <Aside type="mobile" heading="MENU">
        {/* <HeaderMenu
          menu={header.menu}
          viewport="mobile"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        /> */}
      </Aside>
    ) : null);
}
