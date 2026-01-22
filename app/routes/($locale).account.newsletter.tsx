import NewsletterSubs from '~/components/Profile/Account/Newsletter';
import type {Route} from './+types/($locale).account.newsletter';
import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';
import { redirect } from 'react-router';

export async function action({request, context}: Route.ActionArgs) {
  // 1️⃣ Ensure user is logged in
  const isLoggedIn = await context.customerAccount.isLoggedIn();
  if (!isLoggedIn) {
    return redirect('/account/login');
  }

  const formData = await request.formData();
  const subscribe = formData.get('subscribe') === 'true';

  const mutation = subscribe ? CUSTOMER_SUBSCRIBE_MUTATION : CUSTOMER_UNSUBSCRIBE_MUTATION;
  const result = await context.customerAccount.mutate(mutation);

  const errors = subscribe
    ? result.data?.customerEmailMarketingSubscribe?.userErrors
    : result.data?.customerEmailMarketingUnsubscribe?.userErrors;

    if (errors?.length) {
      return {ok: false, errors, status: 400};
    }
    
  
  console.log("Subscribe", subscribe);
  // ✅ Success
  return {
    ok: true,
    subscribed: subscribe,
  }
}


export const meta: Route.MetaFunction = () => {
  return [{title: 'Addresses'}];
};


export async function loader({context}: Route.LoaderArgs) {
  // context.customerAccount.handleAuthStatus();

  return {};
}

export default function Addresses() {

  return (
    <div>
      <ProfileBreadcrumbs title='My Account'/>
      <NewsletterSubs />
    </div>
  );
}

const CUSTOMER_SUBSCRIBE_MUTATION = `#graphql
 mutation customerEmailMarketingSubscribe {
  customerEmailMarketingSubscribe {
    emailAddress {
      email
    }
    userErrors {
      field
      message
    }
  }
}
`;

const CUSTOMER_UNSUBSCRIBE_MUTATION = `#graphql
mutation customerEmailMarketingUnsubscribe {
  customerEmailMarketingUnsubscribe {
    emailAddress {
      email
    }
    userErrors {
      field
      message
    }
  }
}
`;