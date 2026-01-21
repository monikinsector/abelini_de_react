import React from 'react'
import AddressListComponent from '~/components/Profile/Account/AddressList'
import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs'

function AddressList() {
  return (
    <div>
        <ProfileBreadcrumbs title="My Account" />
        <AddressListComponent />
    </div>
  )
}

export default AddressList