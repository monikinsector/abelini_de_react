import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs"
import ProfileWishlist from "~/components/Profile/Wishlist/Wishlist"
import type { Route } from "../+types/root";
import type { WishlistItem } from "~/components/Profile/Wishlist/wishlist.data";

export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const isLoggedIn = await customerAccount.isLoggedIn();

  if(!isLoggedIn) {
    return {
      isLoggedIn: false,
      wishlist: [],
    }
  }
  const wishlist = await customerAccount.query(
    CUSTOMER_ID_QUERY, {}
  )

  if(wishlist.errors && wishlist.errors.length > 0){
    return {
      error: wishlist.errors[0].message
    }
  }
  return {
    wishlist: JSON.parse(wishlist.data?.customer?.metafield?.value),
    isLoggedIn: isLoggedIn,
  }
}

const handleDelete = async ({request, context}: Route.ActionArgs) => {
  const {customerAccount} = context;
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
  await context.customerAccount.mutate(
    METAFIELDS_SET_MUTATION,
    {
      variables: {metafields},
    }
  );

  return new Response(JSON.stringify({
    success: true
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

const handleAdd = async ({request, context}: Route.ActionArgs) => {
  try {
    const {customerAccount} = context;
    const data = await request.json();

    const wishlist = await customerAccount.query(
      CUSTOMER_ID_QUERY, {}
    )
    const parsedWishlist = JSON.parse(wishlist.data?.customer?.metafield?.value);
    const parsedData = JSON.parse(data as string);

    const updatedWishlist = Array.from(
      new Map(
        [...parsedWishlist as WishlistItem[], ...parsedData as WishlistItem[]].map(item => [item.variant_id, item])
      ).values()
    );
    
    const metafields = [
      {
        namespace: 'custom',
        key: 'wishlist',
        ownerId: wishlist.data?.customer.id,
        type: 'multi_line_text_field',
        value: JSON.stringify(updatedWishlist),
      }
    ];
    await context.customerAccount.mutate(
      METAFIELDS_SET_MUTATION,
      {
        variables: {metafields},
      }
    );

    return {
      success: true
    }
  }catch(err){
    console.error("Error parsing data:", err)
    return {
      success: false,
    }
  }
}


export async function action({request, context}: Route.ActionArgs) {
  switch(request.method){
    case 'DELETE':
      return handleDelete({request, context} as Route.ActionArgs);
    case 'POST':
      return handleAdd({request, context} as Route.ActionArgs);
    default:
      return { error: 'Method not allowed', status: 405 };
  }

}

function Wishlist() {
  return (
    <div>
      <ProfileBreadcrumbs data={[{label: 'Home', href: '/'}, {label: 'Account', href: '/account'}, {label: 'My Wish List', href: '/checkout/wishlist'}]}/>
      <ProfileWishlist />
    </div>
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
