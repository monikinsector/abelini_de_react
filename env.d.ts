/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />
/// <reference types="@shopify/hydrogen/react-router-types" />

// Enhance TypeScript's built-in typings.
import '@total-typescript/ts-reset';

// Augment Env with custom env vars (merged with HydrogenEnv from Hydrogen).
declare global {
  interface Env {
    ERP_API_URL?: string;
    SHOPIFY_HANDLE?: string;
    SWAGGER_API_URL?: string;
    SWAGGER_API_AUTH?: string;
    CSRF_TOKEN?: string;
    PUBLIC_GTM_ID?: string;
    /** Set to "1" or "true" on staging only to show server error message in 500 response (never in production). */
    DEBUG_SERVER_ERROR?: string;
  }
}
