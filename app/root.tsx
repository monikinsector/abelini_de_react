import {Analytics, getShopAnalytics, useNonce, Script} from '@shopify/hydrogen';
import {
  Outlet,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteError,
  isRouteErrorResponse,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';

import favicon from '~/assets/favicon.svg';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import tailwindCss from './styles/tailwind.css?url';
import carouselCss from './styles/carousel.css?url';
import {PageLayout} from './components/PageLayout';
import {ZendeskScript} from './components/Common/ZendeskScript';

/* -------------------------------- LINKS -------------------------------- */

export function links() {
  return [
    {rel: 'preconnect', href: 'https://cdn.shopify.com'},
    {rel: 'preconnect', href: 'https://shop.app'},
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

/* ------------------------------ SAFE LOADER ----------------------------- */

async function safeRootLoader(args: Route.LoaderArgs) {
  const {storefront, env, customerAccount, cart} = args.context;

  /* ---------- HEADER (critical) ---------- */
  const headerResult = await storefront.query(HEADER_QUERY, {
    cache: storefront.CacheLong(),
    variables: {headerMenuHandle: 'main-menu'},
  });

  /* ---------- FOOTER (deferred) ---------- */
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {footerMenuHandle: 'footer'},
    })
    .catch(() => null);

  /* ---------- MARKET METAFIELDS ---------- */
  let metafields: Record<string, string> = {};
  let heroBanner: Record<string, any> = {};
  let heroBannerId: string | null = null;

  try {
    const marketData = await storefront.query(LOCALIZATION_MARKET_QUERY);
    const raw = marketData?.localization?.market?.metafields;

    if (Array.isArray(raw)) {
      metafields = Object.fromEntries(
        raw.filter(Boolean).map((m) => [m.key, m.value ?? ''])
      );
    }

    /* ---------- HERO BANNER ---------- */
    try {
      const parsed = JSON.parse(metafields.home_banner || '[]');
      heroBannerId = Array.isArray(parsed) ? parsed[0] : null;
    } catch {
      heroBannerId = null;
    }

    if (heroBannerId) {
      const res = await storefront.query(METAOBJECT_QUERY, {
        variables: {id: heroBannerId},
      });

      const fields = res?.metaobject?.fields;
      if (Array.isArray(fields)) {
        heroBanner = Object.fromEntries(
          fields.map((f) => [f.key, f.reference?.image ?? f.value])
        );
      }
    }
  } catch {
    // swallow ALL market errors
  }

  /* ---------- RETURN SAFE DATA ---------- */
  return {
    header: headerResult ?? null,
    footer,

    metafields,
    heroBanner,
    heroBannerId,

    publicStoreDomain: env.PUBLIC_STORE_DOMAIN ?? '',

    shop:
      env.PUBLIC_STOREFRONT_ID
        ? getShopAnalytics({
            storefront,
            publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
          })
        : null,

    consent: {
      withPrivacyBanner: false,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },

    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),

    publicVars: {
      GTM_ID: env?.PUBLIC_GTM_ID ?? '',
    },
  };
}

/* ------------------------------ MAIN LOADER ----------------------------- */

export async function loader(args: Route.LoaderArgs) {
  try {
    return await safeRootLoader(args);
  } catch (error) {
    console.error('ROOT LOADER FAILED — FALLBACK MODE', error);

    const {storefront} = args.context;

    return {
      header: null,
      footer: null,
      metafields: {},
      heroBanner: {},
      heroBannerId: null,
      publicStoreDomain: '',
      shop: null,
      consent: {
        withPrivacyBanner: false,
        country: storefront.i18n.country,
        language: storefront.i18n.language,
      },
      cart: null,
      isLoggedIn: false,
      publicVars: {},
    };
  }
}

/* -------------------------------- LAYOUT -------------------------------- */

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  const data = useRouteLoaderData<typeof loader>('root');
  const GTM_ID = data?.publicVars?.GTM_ID;

  return (
    <html lang="en">
      <head>
        <Meta />
        <Links />
        <link rel="stylesheet" href={tailwindCss} />
        <link rel="stylesheet" href={carouselCss} />

        <Script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];`,
          }}
        />

        {GTM_ID && (
          <Script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `
              (function(w,d,s,l,i){
                w[l]=w[l]||[];
                w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
                var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s); j.async=true;
                j.src='https://www.googletagmanager.com/gtm.js?id='+i;
                f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${GTM_ID}');
            `,
            }}
          />
        )}
      </head>
      <body>
        <ZendeskScript />
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

/* -------------------------------- APP -------------------------------- */

export default function App() {
  const data = useRouteLoaderData<typeof loader>('root');

  return (
    <Analytics.Provider
      cart={data?.cart}
      shop={data?.shop}
      consent={data?.consent}
    >
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

/* ----------------------------- ERROR BOUNDARY ---------------------------- */

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div style={{padding: 40}}>
      <h1>Something went wrong</h1>
      <pre>
        {isRouteErrorResponse(error)
          ? error.data
          : error instanceof Error
          ? error.message
          : 'Unknown error'}
      </pre>
    </div>
  );
}

/* ------------------------------ QUERIES -------------------------------- */

const LOCALIZATION_MARKET_QUERY = `#graphql
  query RootLocalizationMarket {
    localization {
      market {
        metafields(
          identifiers: [
            { namespace: "custom", key: "home_banner" }
          ]
        ) {
          key
          value
        }
      }
    }
  }
`;

const METAOBJECT_QUERY = `#graphql
  query MetaobjectById($id: ID!) {
    metaobject(id: $id) {
      fields {
        key
        value
        reference {
          ... on MediaImage {
            image {
              url
              altText
            }
          }
        }
      }
    }
  }
`;
