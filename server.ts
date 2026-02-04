// Virtual entry point for the app
import {storefrontRedirect} from '@shopify/hydrogen';
import {createRequestHandler} from '@shopify/hydrogen/oxygen';
import {createHydrogenRouterContext} from '~/lib/context';

/**
 * Serialize error for logging (message, stack, cause) so staging logs show the real failure.
 */
function formatErrorForLog(error: unknown): string {
  if (error instanceof Error) {
    const cause = error.cause instanceof Error ? formatErrorForLog(error.cause) : String(error.cause);
    return [
      `[${error.name}] ${error.message}`,
      error.stack ?? '(no stack)',
      cause ? `Cause: ${cause}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return String(error);
}

/**
 * Export a fetch handler in module format.
 */
export default {
  async fetch(
    request: Request,
    env: Env,
    executionContext: ExecutionContext,
  ): Promise<Response> {
    try {
      const hydrogenContext = await createHydrogenRouterContext(
        request,
        env,
        executionContext,
      );

      /**
       * Create a Remix request handler and pass
       * Hydrogen's Storefront client to the loader context.
       * Use env.NODE_ENV on Oxygen; fallback to process.env for local.
       * Normalize build: some bundlers (e.g. Oxygen worker) expose the server build as default export.
       */
      const mode =
        (env as Env & {NODE_ENV?: string}).NODE_ENV ?? process.env.NODE_ENV;
      // eslint-disable-next-line import/no-unresolved
      const buildModule = await import('virtual:react-router/server-build');
      const hasRoutes =
        (buildModule as {routes?: unknown}).routes != null;
      const buildWithRoutes = hasRoutes
        ? buildModule
        : (buildModule as {default?: {routes?: unknown}})?.default ?? buildModule;
      if ((buildWithRoutes as {routes?: unknown}).routes == null) {
        throw new Error(
          'Server build has no routes. Ensure "shopify hydrogen build" completed and the worker uses the built server output.',
        );
      }
      const handleRequest = createRequestHandler({
        build: buildWithRoutes as Awaited<typeof buildModule>,
        mode: mode || 'production',
        getLoadContext: () => hydrogenContext,
      });

      const response = await handleRequest(request);

      if (hydrogenContext.session.isPending) {
        response.headers.set(
          'Set-Cookie',
          await hydrogenContext.session.commit(),
        );
      }

      if (response.status === 404) {
        /**
         * Check for redirects only when there's a 404 from the app.
         * If the redirect doesn't exist, then `storefrontRedirect`
         * will pass through the 404 response.
         */
        return storefrontRedirect({
          request,
          response,
          storefront: hydrogenContext.storefront,
        });
      }

      return response;
    } catch (error) {
      // Log full details so staging logs (Oxygen dashboard / Cloudflare) show the real error
      const errorDetail = formatErrorForLog(error);
      console.error('[Hydrogen server error]', errorDetail);
      console.error('[Hydrogen server error] Request:', request.method, request.url);

      // Optional: set DEBUG_SERVER_ERROR=1 on staging to see error message in response (do not use in production)
      const debugErrors = (env as Env & {DEBUG_SERVER_ERROR?: string}).DEBUG_SERVER_ERROR;
      const showErrorInResponse = debugErrors === '1' || debugErrors === 'true';
      const errorMessage = error instanceof Error ? error.message : String(error);
      const body = showErrorInResponse ? `Server error: ${errorMessage}` : 'An unexpected error occurred.';

      return new Response(body, {status: 500});
    }
  },
};
