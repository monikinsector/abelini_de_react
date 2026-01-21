import WishlistProductCard from "./ProductCard"

function ProfileWishlist() {
  return (
    <section className="py-8">
        <div className="container mx-auto grid md:grid-cols-2 grid-cols-1 gap-3 ">
            <WishlistProductCard />
        </div>
    </section>
  )
}

export default ProfileWishlist