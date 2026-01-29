import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';
import type {Route} from '../+types/root';
import OrdersTable from '~/components/Profile/Account/OrdersTable';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Orders'}];
};

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const url = new URL(request.url);
  const cursor = url.searchParams.get('cursor') ?? null;

  const result = await customerAccount.query(ORDERS_QUERY, {
    variables: {
      first: 10,
      after: cursor,
    },
  });

  if (result.errors && result.errors.length > 0) {
    return {
      success: false,
      error: result.errors[0].message,
    };
  }

  const ordersConnection = result.data?.customer?.orders;
  return {
    success: true,
    orders: ordersConnection?.edges ?? [],
    pageInfo: ordersConnection?.pageInfo ?? null,
  };
}

export default function Orders() {
  return (
    <div className="orders">
      <ProfileBreadcrumbs title='Order History' data={[{label: "HOME", href: "/"}, {label: "ACCOUNT", href: "/account"}, {label: "ORDER HISTORY", href: "/account/orders"}]}/>
      <OrdersTable />
    </div>
  );
}

const ORDERS_QUERY = `#graphql
  query Orders($first: Int!, $after: String) {
    customer {
      orders(first: $first, after: $after, reverse: true) {
        edges {
          node {
            createdAt
            cancelledAt
            financialStatus
            fulfillmentStatus
            customer {
              displayName
            }
            id
            number
            fulfillmentStatus
            totalPrice {
              amount
              currencyCode
            }
            lineItems(first: 50) {
              nodes {
                quantity
              }
            }
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;