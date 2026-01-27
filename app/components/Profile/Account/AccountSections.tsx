import { Link } from "react-router";
import { accountSections } from "./Data/account.data";



function AccountSection() {
  return (
    <section className="container mx-auto max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accountSections.map((section) => {
                return (
                    <div key={section.title} className="col-span-1 py-4 border-b border-b-gray-200 mb-4">
                        <div className="border border-gray-200 bg-bg-secondary px-3 py-2 mb-2">
                            <h3 className="text-[1.5rem] uppercase tracking-wide">{section.title}</h3>
                        </div>
                        {section.links.map((link) => {
                            return (
                                <Link key={link.name} to={link.href} className="text-p-13 block">- {link.name}</Link>
                            )
                        })}
                    </div>
                )
            })}
            <div className="col-span-1 py-4 border-b border-b-gray-200 mb-4">
                <div className="border border-gray-200 bg-bg-secondary px-3 py-2 mb-2">
                    <h3 className="text-[1.5rem] uppercase tracking-wide">Others</h3>
                </div>
                <form method="post" action="/account/logout">
                    <button type="submit" className="text-p-13 block cursor-pointer">- Logout</button>
                </form>
            </div>
        </div>
    </section>
  )
}

export default AccountSection