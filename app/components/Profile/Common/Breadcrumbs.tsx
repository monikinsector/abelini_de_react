import Breadcrumb from "~/components/Common/Breadcrumb"

function ProfileBreadcrumbs() {
  return (
    <section className="bg-[#f4f4f4] ">
        <div className="flex justify-end container mx-auto">
            <Breadcrumb items={[{label: 'Home', href: '/'}, {label: 'Wishlist', href: '/wishlist'}]} />
        </div>
    </section>
  )
}

export default ProfileBreadcrumbs