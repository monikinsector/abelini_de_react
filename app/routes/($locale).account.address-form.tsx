import NewAccountForm from "~/components/Profile/Account/NewAccountForm"
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs"
import type { Route } from "../+types/root";


export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;
  const formData = await request.formData();
  const url = new URL(request.url);
  const addressIdRaw = formData.get('addressId') ?? url.searchParams.get('id');
  const addressId = typeof addressIdRaw === 'string' && addressIdRaw.trim() ? addressIdRaw.trim() : null;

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

  let addressData;
  if (addressId) {
    addressData = await customerAccount.mutate(CUSTOMER_ADDRESS_UPDATE, {
      variables: {
        addressId,
        address,
        defaultAddress,
      },
    });
  } else {
    addressData = await customerAccount.mutate(CUSTOMER_ADDRESS_CREATE, {
      variables: {
        address,
        defaultAddress,
      },
    });
  }

  const userErrors =
    addressData.data?.customerAddressUpdate?.userErrors ??
    addressData.data?.customerAddressCreate?.userErrors ??
    [];
  if (userErrors.length > 0) {
    return {
      success: false,
      error: userErrors[0].message,
      userErrors: userErrors.map((e: {field?: string[]; message: string}) => ({ field: e.field, message: e.message })),
    };
  }
  if (addressData.errors && addressData.errors.length > 0) {
    return {
      success: false,
      error: addressData.errors[0].message,
    };
  }
  return { success: true };
}

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  // Is there is a query in the URL with the address id, then we need to fetch the address details
  const url = new URL(request.url);
  const addressId = url.searchParams.get('id');
  if(addressId){
    const address = await customerAccount.query(
      CUSTOMER_ADDRESS_DETAILS,
      {
        variables: {
          addressId: addressId,
        }
      }
    )

    const currentAddress = address.data.customer.addresses.edges.find((edge: {node: {id: string}}) => edge.node.id === addressId);
    let addressDetail = null;
    if(currentAddress){
      let isAddressDefault = address.data.customer.defaultAddress.id === addressId;
      if(address.data.customer.defaultAddress){
        isAddressDefault = address.data.customer.defaultAddress.id === addressId;
      }
      addressDetail = {...currentAddress.node, isDefault: isAddressDefault};
    }

    return {
      addressDetail: addressDetail,
      success: true
    }
  }
  return {
    addresses: [],
    defaultAddress: null
  }
}



function AddressForm() {
  return (
    <div>
        <ProfileBreadcrumbs title="My Account" data={[{label: "HOME", href: "/"}, {label: "ACCOUNT", href: "/account"}]}/>
        <NewAccountForm />
    </div>
  )
}

export default AddressForm;

// Customer Address Create Mutation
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

// Customer Address Update Mutation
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

// Customer Address Details Query
const CUSTOMER_ADDRESS_DETAILS = `#graphql
query customerAddresses {
  customer {
    addresses(first: 20) {
      edges {
        node {
          id
          firstName
          lastName
          company
          address1
          address2
          city
          territoryCode
          zoneCode
          zip
          phoneNumber
        }
      }
    }
    defaultAddress {
      id
    }
  }
}
`