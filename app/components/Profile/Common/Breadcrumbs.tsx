import Breadcrumb from "~/components/Common/Breadcrumb"
import { cn } from "~/lib/utils"

function ProfileBreadcrumbs({title}: {title?: string}) {
  return (
    <section className="bg-[#f4f4f4] border-b border-b-gray-300 py-1">
        <div className={cn("flex container mx-auto items-center px-5", title ? "justify-between" : "justify-end")}>
          {title && <h1 className="text-[1.125rem] uppercase tracking-wide font-bold ">{title}</h1>}
            <Breadcrumb items={[{label: 'Home', href: '/'}, {label: 'Wishlist', href: '/wishlist'}]} />
        </div>
    </section>
  )
}

export default ProfileBreadcrumbs