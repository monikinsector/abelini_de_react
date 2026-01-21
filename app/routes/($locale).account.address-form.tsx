import NewAccountForm from "~/components/Profile/Account/NewAccountForm"
import ProfileBreadcrumbs from "~/components/Profile/Common/Breadcrumbs"

function AddressForm() {
  return (
    <div>
        <ProfileBreadcrumbs title="My Account" />
        <NewAccountForm />
    </div>
  )
}

export default AddressForm