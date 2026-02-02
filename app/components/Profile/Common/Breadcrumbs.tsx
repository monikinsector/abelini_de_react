import Breadcrumb from "~/components/Common/Breadcrumb"
import { cn } from "~/lib/utils"

interface BreadcrumbItem {
  label: string;
  href: string;
}

function ProfileBreadcrumbs({title, data}: Readonly<{title?: string, data?: BreadcrumbItem[]}>) {
  return (
    <section className="bg-[#f4f4f4] border-b border-b-gray-300 py-1">
        <div className={cn("flex container mx-auto items-center px-5", title ? "justify-between" : "justify-end")}>
          {title && <h1 className="text-[1.125rem] uppercase tracking-wide font-bold ">{title}</h1>}
            <Breadcrumb items={data || []} />
        </div>
    </section>
  )
}

export default ProfileBreadcrumbs