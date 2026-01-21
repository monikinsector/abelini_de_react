import { Link } from "react-router";

const accountSections = [
    {
        title: "My Profile",
        links: [
            {
                name: "Modify your address book entries",
                href: "/account/address-list"
            }
        ]
    },{
        title: "My Orders",
        links: [
            {
                name: "My Shopping Bag",
                href: "/checkout/cart"
            },{
                name: "View your order history",
                href: "/account/order-list"
            }
        ]
    },{
        title: "My Wishlist",
        links: [
            {
                name: "My Wishlist",
                href: "/checkout/wishlist"
            }
        ]
    },{
        title: "Newsletter",
        links: [
            {
                name: "Subscribe / unsubscribe to newsletter",
                href: "/account/newsletter"
            }
        ]
    },{
        title: "Others",
        links: [
            {
                name: "Logout",
                href: "/logout"
            }
        ]
    }
]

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
        </div>
    </section>
  )
}

export default AccountSection