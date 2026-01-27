import NewAccountForm from "~/components/Profile/Account/NewAccountForm"
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs"
import type { Route } from "../+types/root";
import { useLoaderData } from "react-router";
import type { AddressListLoaderData } from "~/components/Profile/Account/AddressList";


export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;
  const formData = await request.formData();

  const address = {
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    company: formData.get('company'),
    phoneNumber: formData.get('phoneNumber'),
    address1: formData.get('address1'),
    address2: formData.get('address2'),
    city: formData.get('city'),
    territoryCode: formData.get('territoryCode'), // country code
    zoneCode: formData.get('zoneCode'), // state code
    zip: formData.get('zip'),
  }
  const defaultAddress = formData.get('defaultAddress') === 'on';

  const newAddress = await customerAccount.mutate(
    CUSTOMER_ADDRESS_CREATE,
    {
      variables: {
        address,
        defaultAddress,
      },
    },
  )

  if(newAddress.data?.customerAddressCreate.userErrors){
    newAddress.data?.customerAddressCreate.userErrors.forEach((error) => {
      console.log("error Here: ", error.message)
    })
  }
  if(newAddress.errors && newAddress.errors.length > 0){
    return {
      success: false,
      error: newAddress.errors[0].message
    }
  }
  return {
    success: true
  }
}

export async function loader({request, context}: Route.LoaderArgs) {
  return {
    addresses: [],
    defaultAddress: null
  }
}



function AddressForm() {
  const {addresses, defaultAddress} = useLoaderData<{addresses: {node: AddressListLoaderData}[], defaultAddress: {node: AddressListLoaderData | null}}>();
  console.log("Addresses", addresses);
  console.log("Default Address", defaultAddress);
  return (
    <div>
        <ProfileBreadcrumbs title="My Account" />
        <NewAccountForm />
    </div>
  )
}

export default AddressForm;

const CUSTOMER_ADDRESS_CREATE = `#graphql
mutation customerAddressCreate(
  $address: CustomerAddressInput!
  $defaultAddress: Boolean
) {
  customerAddressCreate(
    address: $address
    defaultAddress: $defaultAddress
  ) {
    customerAddress {
      id
      firstName
      lastName
      address1
      address2
      city
      company
      territoryCode
      zoneCode
      zip
      phoneNumber
    }
    userErrors {
      field
      message
    }
  }
}
`;

const CUSTOMER_ADDRESS_UPDATE = `#graphql
mutation customerAddressUpdate($addressId: ID!, $address: CustomerAddressInput, $defaultAddress: Boolean) {
  customerAddressUpdate(addressId: $addressId, address: $address, defaultAddress: $defaultAddress) {
    customerAddress {
      id
      firstName
      lastName
      address1
      address2
      city
      company
      territoryCode
      zoneCode
      zip
      phoneNumber
    }
    userErrors {
      field
      message
    }
  }
}
`;

const CUSTOMER_ADDRESS_DELETE = `#graphql
mutation customerAddressDelete($addressId: ID!) {
  customerAddressDelete(addressId: $addressId) {
    deletedAddressId
    userErrors {
      field
      message
    }
  }
}
` 