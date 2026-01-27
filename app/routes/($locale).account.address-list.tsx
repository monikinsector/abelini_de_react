import AddressListComponent from '~/components/Profile/Account/AddressList'
import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs'
import type { Route } from '../+types/root';
import { DELETE_ADDRESS_MUTATION } from '~/graphql/customer-account/CustomerAddressMutations';
import { redirect } from 'react-router';

export async function loader({context}: Route.LoaderArgs){
  const {customerAccount} = context;
  const addresses = await customerAccount.query(
    CUSTOMER_ID_QUERY, {}
  )

  if(addresses.errors && addresses.errors.length > 0){
    return {
      error: addresses.errors[0].message
    }
  }

  console.log("addresses", addresses.data?.customer?.addresses?.edges)
  console.log("defaultAddress", addresses.data?.customer?.defaultAddress)
  return {
    addresses: addresses.data?.customer?.addresses?.edges,
    defaultAddress: {node: addresses.data?.customer?.defaultAddress}
  }
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;
  
  if (request.method !== 'DELETE') {
    return { error: 'Method not allowed' };
  }

  const formData = await request.formData();
  const addressId = formData.get('addressId');

  if (!addressId || typeof addressId !== 'string') {
    return { error: 'Address ID is required' };
  }

  try {
    const {data, errors} = await customerAccount.mutate(
      DELETE_ADDRESS_MUTATION,
      {
        variables: {
          addressId: decodeURIComponent(addressId),
          language: customerAccount.i18n.language,
        },
      },
    );

    if(data?.customerAddressDelete?.userErrors){
      data?.customerAddressDelete?.userErrors.forEach((error) => {
        console.log("error Here: ", error.message)
      })
    }
    console.log("data?.customerAddressDelete?.userErrors", data?.customerAddressDelete?.userErrors)
    console.log("Errors Here: ", errors)

    if (errors?.length) {
      return { error: errors[0].message };
    }

    if (data?.customerAddressDelete?.userErrors?.length) {
      return { error: data.customerAddressDelete.userErrors[0].message };
    }

    if (!data?.customerAddressDelete?.deletedAddressId) {
      return { error: 'Address deletion failed' };
    }

    // Redirect to refresh the list
    return redirect('/account/address-list');
  } catch (error: unknown) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: 'An unknown error occurred' };
  }
}

function AddressList() {
  return (
    <div>
      <ProfileBreadcrumbs title="My Account" />
      <AddressListComponent />
    </div>
  )
}

export default AddressList;


const CUSTOMER_ID_QUERY = `#graphql
  query CustomerId {
    customer {
      addresses(first: 10, skipDefault: true) {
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
            phoneNumber
          }
        }
      }
      defaultAddress {
        id
        firstName
        lastName
        address1
        address2
        city
        province
        country
        zip
        phoneNumber
      }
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