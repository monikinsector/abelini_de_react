import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {
  createContentSecurityPolicy,
  type HydrogenRouterContextProvider,
} from '@shopify/hydrogen';
import type {EntryContext} from 'react-router';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: HydrogenRouterContextProvider,
) {
  const isProd = context.env.NODE_ENV === 'production';

  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },

    defaultSrc: ["'self'"],

    scriptSrc: [
      "'self'",
      "'unsafe-inline'",
      'https://cdn.shopify.com',
      'https://*.shopify.com',
      'https://*.googletagmanager.com',
      'https://*.google-analytics.com',
      'https://widget.trustpilot.com',
      'https://integrations.etrusted.com',
      'https://static.zdassets.com',
      'https://*.zdassets.com',
    ],

    styleSrc: [
      "'self'",
      "'unsafe-inline'",
      'https://cdn.shopify.com',
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://integrations.etrusted.com',
      'https://*.zdassets.com',
    ],

    fontSrc: [
      "'self'",
      'https://fonts.gstatic.com',
      'https://cdn.shopify.com',
    ],

    imgSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://*.cdninstagram.com',
      'https://*.fbcdn.net',
      'https://images.weserv.nl',
      'data:',
    ],

    connectSrc: [
      "'self'",
      'https://monorail-edge.shopifysvc.com',
      'https://widget.trustpilot.com',
      'https://integrations.etrusted.com',
      'https://*.zendesk.com',
      'https://*.zdassets.com',
      'https://*.zopim.com',
      'wss://*.zopim.com',
      'wss://widget-mediator.zopim.com',
      'https://instafeed.nfcube.com',
      ...(!isProd
        ? [
            'http://localhost:*',
            'ws://localhost:*',
            'ws://127.0.0.1:*',
          ]
        : []),
    ],

    frameSrc: [
      "'self'",
      'https://widget.trustpilot.com',
      'https://*.zendesk.com',
      'https://*.zdassets.com',
      'https://integrations.etrusted.com',
      'https://cdn.shopify.com'
    ]
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}