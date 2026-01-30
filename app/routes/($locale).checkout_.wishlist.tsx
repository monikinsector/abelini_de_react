import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs"
import ProfileWishlist from "~/components/Profile/Wishlist/Wishlist"
import type { Route } from "../+types/root";
import {CartProvider} from '@shopify/hydrogen-react';


export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const wishlist = await customerAccount.query(
    CUSTOMER_ID_QUERY, {}
  )

  // For the customer ID
  // console.log("wishlist", wishlist.data.customer.id)
  if(wishlist.errors && wishlist.errors.length > 0){
    return {
      error: wishlist.errors[0].message
    }
  }
  return {
    wishlist: JSON.parse(wishlist.data?.customer?.metafield?.value)
  }
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  if (request.method !== 'DELETE') {
    return { error: 'Method not allowed' };
  }

  // const { id } = await request.json()
  const formData = await request.formData();
  const id = formData.get('id');

  
  const wishlist = await customerAccount.query(
    CUSTOMER_ID_QUERY, {}
  )
  const parsedWishlist = JSON.parse(wishlist.data?.customer?.metafield?.value);
  const updatedWishlist = (parsedWishlist as {[key: string]: string}[]).filter((item) => item.variant_id !== id);

  const metafields = [
    {
      namespace: 'custom',
      key: 'wishlist',
      ownerId: wishlist.data?.customer.id,
      type: 'multi_line_text_field',
      value: JSON.stringify(updatedWishlist),
    }
  ];
  const response = await context.customerAccount.mutate(
    METAFIELDS_SET_MUTATION,
    {
      variables: {metafields},
    }
  );


  if(response.data.metafieldsSet.userErrors.length > 0){
    response.data.metafieldsSet.userErrors.forEach((error: any) => {
      console.log("error", error.message)
    })
  }
  console.log("response", response.data.metafieldsSet)

  return {
    success: true
  }

}

function Wishlist() {
  return (
    <CartProvider>
    <div>
      <ProfileBreadcrumbs data={[{label: 'Home', href: '/'}, {label: 'Account', href: '/account'}, {label: 'My Wish List', href: '/checkout/wishlist'}]}/>
      <ProfileWishlist />
    </div>
    </CartProvider>
  )
}

export default Wishlist;

const CUSTOMER_ID_QUERY = `#graphql
  query CustomerId {
    customer {
      id
      metafield(namespace: "custom", key: "wishlist") {
        id
        key
        namespace
        value
        type
      }
    }
  }
`;

export const METAFIELDS_SET_MUTATION = `#graphql
  mutation MetafieldsSet($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      metafields {
        key
        namespace
        value
        createdAt
        updatedAt
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;
