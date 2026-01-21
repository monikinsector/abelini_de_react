// import {redirect} from 'react-router';

import AccountSection from "~/components/Profile/Account/AccountSections";
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs";

export async function loader() {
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