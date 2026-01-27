// import {redirect} from 'react-router';

import AccountSection from "~/components/Profile/Account/AccountSections";
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs";
import type { Route } from "../+types/root";
import { redirect, useLoaderData } from "react-router";

export async function loader({context, request}: Route.LoaderArgs) {
  const isLoggedIn = await context.customerAccount.isLoggedIn();

  if (!isLoggedIn) {
    const url = new URL(request.url);
    throw redirect(
      `/account/login?return_to=${encodeURIComponent(url.pathname)}`
    );
  }

  return {};

//   return redirect('/account/orders');
}


export default function Account() {
  return (
    <div>
      <ProfileBreadcrumbs title="My Account" />
      <AccountSection />
    </div>
  );
}

// Query to get the newsletter status of the customer
const CUSTOMER_FIELDS_INTROSPECTION = `#graphql
  query EmailAddressFields {
  __type(name: "CustomerEmailAddress") {
    fields {
      name
      description
      type {
        name
        kind
      }
    }
  }
}

`;
