import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';
import OrderDetails from '~/components/Profile/Account/OrderDetails';

export default function OrderRoute() {
  return (
   <div>
    <ProfileBreadcrumbs title='Order Information'/>
    <OrderDetails />
   </div>
  );
}
