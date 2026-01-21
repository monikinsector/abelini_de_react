import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';
import type {Route} from './+types/account.orders._index';
import OrdersTable from '~/components/Profile/Account/OrdersTable';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Orders'}];
};

export async function loader({request, context}: Route.LoaderArgs) {
  return {}
}

export default function Orders() {
  // const {customer, filters} = useLoaderData<OrdersLoaderData>();
  // const {orders} = customer;

  return (
    <div className="orders">
      <ProfileBreadcrumbs title='My Orders'/>
      <OrdersTable />
    </div>
  );
}
