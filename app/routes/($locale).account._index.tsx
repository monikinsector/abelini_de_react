// import {redirect} from 'react-router';

import AccountSection from "~/components/Profile/Account/AccountSections";
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs";
import type { Route } from "../+types/root";
import { redirect } from "react-router";

export async function loader({context, request}: Route.LoaderArgs) {
  const isLoggedIn = await context.customerAccount.isLoggedIn();

  if (!isLoggedIn) {
    const url = new URL(request.url);
    throw redirect(
      `/account/login?return_to=${encodeURIComponent(url.pathname)}`
    );
  }

  return {};
}


export default function Account() {
  return (
    <div>
      <ProfileBreadcrumbs title="My Account" data={[{label: "HOME", href: "/"}, {label: "ACCOUNT", href: "/account"}]}/>
      <AccountSection />
    </div>
  );
}