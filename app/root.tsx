import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';
import favicon from '~/assets/favicon.svg';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import tailwindCss from './styles/tailwind.css?url';
import carouselCss from './styles/carousel.css?url';
import ringCategoryCss from './styles/ringcategory.css?url';
import {PageLayout} from './components/PageLayout';
/**
 * Zendesk Script for live chat
 */
import {ZendeskScript} from './components/Common/ZendeskScript';
import { Script } from '@shopify/hydrogen';

export type RootLoader = typeof loader;

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    // Preconnect to Zendesk domains for improved chat widget loading performance
    {
      rel: 'preconnect',
      href: 'https://static.zdassets.com',
    },
    {
      rel: 'preconnect',
      href: 'https://widget-mediator.zopim.com',
    },
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = await loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  const {storefront, env} = args.context;

  const marketData = await storefront.query(LOCALIZATION_MARKET_QUERY);
  const market = marketData?.localization?.market ?? null;
  const rawMetafields = market?.metafields;
  const marketMetafields = Array.isArray(rawMetafields)
    ? rawMetafields.filter((m) => m != null)
    : [];
  const metafields: Record<string, string | null> = Object.fromEntries(
    marketMetafields.map((m) => [m!.key, m!.value])
  );
  const heroBannerId = (JSON.parse(metafields.home_banner || '[]') as string[])[0] as string | undefined;
  let heroBanner: Record<string, any> = {};
  if (heroBannerId) {
    const res = await storefront.query(METAOBJECT_QUERY, {
      variables: { id: heroBannerId },
    });
    const fields = res?.metaobject?.fields;
    if (Array.isArray(fields) && fields.length > 0) {
      heroBanner = Object.fromEntries(
        fields.map((field: any) => [
          field.key,
          field.reference?.image ?? field.value,
        ])
      );
    }
  }

  // Transform metafields to match PageLayout expected structure (guard against null/undefined)
  const safeMetafields = metafields != null ? metafields : {};
  const transformedMetafields: { metafields: { [key: string]: string } } = {
    metafields: Object.fromEntries(
      Object.entries(safeMetafields ?? {}).map(([key, value]) => [key, value ?? ''])
    )
  };

  const {cart} = args.context;
  const cartQuantity = await cart.get();
  const totalCartQuantity = cartQuantity?.totalQuantity ?? 0;

  


  return {
    ...deferredData,
    ...criticalData,
    metafields: transformedMetafields.metafields,
    heroBanner,
    heroBannerId,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    totalCartQuantity: totalCartQuantity,
    // Zendesk Web Widget API key - accessed using bracket notation to handle optional env vars
    // @ts-expect-error - PUBLIC_ZENDESK_KEY may not be in the Env type definition
    zendeskKey: env['PUBLIC_ZENDESK_KEY'],
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
    publicVars: {
      GTM_ID: env?.PUBLIC_GTM_ID ?? "",
    }
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {header};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
async function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer', // Adjust to your footer menu handle
      },
    })
    .catch((error: Error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
    const isLoggedIn = await customerAccount.isLoggedIn();
    // const customer = await customerAccount.handleAuthStatus()
  return {
    cart: cart.get(),
    isLoggedIn: isLoggedIn,
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();

  const data = useRouteLoaderData<RootLoader>('root');
  const GTM_ID = data?.publicVars?.GTM_ID;

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href={tailwindCss}></link>
        <link rel="stylesheet" href={carouselCss}></link>
        <link rel="stylesheet" href={ringCategoryCss}></link>
        {/* <link rel="stylesheet" href={resetStyles}></link>
        <link rel="stylesheet" href={appStyles}></link> */}
        <Meta />
        <Links />
        
        {/* Initialize dataLayer */}
        <Script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
            `,
          }}
        />

        {/* GTM container */}
        <Script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){
                w[l]=w[l]||[];
                w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
                var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),
                    dl=l!='dataLayer'?'&l='+l:'';
                j.async=true;
                j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
                f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${GTM_ID}');
            `,
          }}
        />
      </head>
      <body>
        <noscript>
          <iframe
            title='GTM-Analytics'
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <div>
        </div>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  if (!data) {
    return (
      <>
        <ZendeskScript />
        <Outlet />
      </>
    );
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <ZendeskScript />
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="route-error">
      <h1>Oops</h1>
      <h2>{errorStatus}</h2>
      {errorMessage && (
        <fieldset>
          <pre>{errorMessage}</pre>
        </fieldset>
      )}
    </div>
  );
}


/* ---------------- MARKET QUERY ---------------- */

const LOCALIZATION_MARKET_QUERY = `#graphql
  query RootLocalizationMarket {
    localization {
      market {
        handle
        metafields(
          identifiers: [
            { namespace: "custom", key: "announcement_bar_text_desktop" }
            { namespace: "custom", key: "announcement_bar_link" }
            { namespace: "custom", key: "trustpilot_text" }
            { namespace: "custom", key: "global_phone" }
            { namespace: "custom", key: "global_email" }
            { namespace: "custom", key: "home_banner" }
          ]
        ) {
          key
          value
        }
      }
      country {
        isoCode
      }
    }
  }
`;

/* ---------------- METAOBJECT QUERY ---------------- */

const METAOBJECT_QUERY = `#graphql
  query MetaobjectById($id: ID!) {
    metaobject(id: $id) {
      id
      type
      fields {
        key
        value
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
`;

