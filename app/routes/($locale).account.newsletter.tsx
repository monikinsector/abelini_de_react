import NewsletterSubs from '~/components/Profile/Account/Newsletter';
import type {Route} from './+types/($locale).account.newsletter';
import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;
  const formData = await request.formData();
  const subscribe = formData.get('subscribe') === 'true';

  const customerMutation = subscribe ? CUSTOMER_MARKETING_SUBSCRIBE_MUTATION : COSTUMER_MARKETING_UNSUBSCRIBE_MUTATION;
  await customerAccount.mutate(
    customerMutation,
  );

  return {
    message: subscribe ? 'You have successfully subscribed to our newsletter!' : 'You have successfully unsubscribed from our newsletter!',
    success: true,
  }
}


export const meta: Route.MetaFunction = () => {
  return [{title: 'Addresses'}];
};


export async function loader({context, request}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  const customer = await context.customerAccount.query(
    CUSTOMER_ID_QUERY,
  );
  const user = customer.data?.customer;

  return {marketingState: user?.emailAddress?.marketingState};
}

export default function Addresses() {
  return (
    <div>
      <ProfileBreadcrumbs title='My Account'/>
      <NewsletterSubs />
    </div>
  );
}


const CUSTOMER_MARKETING_SUBSCRIBE_MUTATION = `#graphql
  mutation customerEmailMarketingSubscribe {
    customerEmailMarketingSubscribe {
      emailAddress {
        emailAddress
        marketingState
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const COSTUMER_MARKETING_UNSUBSCRIBE_MUTATION = `#graphql
  mutation customerEmailMarketingUnsubscribe {
  customerEmailMarketingUnsubscribe {
    emailAddress {
      emailAddress
      marketingState
    }
    userErrors {
      field
      message
    }
  }
}
`;


const CUSTOMER_ID_QUERY = `#graphql
  query CustomerId {
    customer {
      id
      firstName
      lastName
      emailAddress {
        emailAddress
        marketingState
      }
      addresses(first: 10) {
        edges {
          node {
            id
            firstName
            lastName
            address1
            address2
            city
            province
            country
            zip
          }
        }
      }
    }
  }
`;
