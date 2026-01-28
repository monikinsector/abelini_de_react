import { useLoaderData } from "react-router";
import WishlistProductCard from "./ProductCard"
import type { WishlistItem } from "./wishlist.data";

function ProfileWishlist() {
  const {wishlist} = useLoaderData<{wishlist: WishlistItem[]}>();

  return (
    <section className="py-8">
        <div className="container mx-auto grid md:grid-cols-2 grid-cols-1 gap-3 ">
          {wishlist.length > 0 ? (
            wishlist.map((product) => {
              const simplifiedProperties = product.properties.reduce((acc, { key, value }) => {
                acc[key] = value;
                return acc;
              }, {} as Record<string, string>);

              console.log("product", product);
              return (
                <div>
                  <WishlistProductCard data={{...product, properties: simplifiedProperties}} />
                </div>
              );
            })
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white px-6 py-10 text-center">
              <p className="text-lg font-medium text-gray-900">No items in your wishlist yet</p>
              <p className="mt-2 text-sm text-gray-500">
                Save your favourite pieces here to view or purchase them later.
              </p>
            </div>
          )}
        </div>
    </section>
  )
}

export default ProfileWishlist