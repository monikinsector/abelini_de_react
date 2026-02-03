import { Link, useLoaderData } from "react-router";
import WishlistProductCard from "./ProductCard"
import type { WishlistItem } from "./wishlist.data";
import { useEffect, useMemo, useState, memo } from "react";

const ProfileWishlist = memo(function ProfileWishlist() {
  const {wishlist, isLoggedIn} = useLoaderData<{wishlist: WishlistItem[], isLoggedIn: boolean}>();
  const [wishlistData, setWishlistData] = useState<WishlistItem[]>(wishlist);

  useEffect(() => {
    const data = localStorage.getItem("wishlist_item");

    if(!isLoggedIn){
      if(data){
        const parsedData = JSON.parse(data);
        setWishlistData(parsedData as WishlistItem[]);
      }
    }else{
      if(data){
        fetch("/checkout/wishlist", {
          method: "POST",
          body: JSON.stringify(data),
        }).then((res) => {
          if(res.ok){
            localStorage.removeItem("wishlist_item");
          }
        }).catch((err) => {
          console.error("Error syncing wishlist data to the shopify:", err);
        });
      }
      // Sync the wishlist data to the shopify
    }
  }, [isLoggedIn]);

  // Delete cookie here for redirect_to
  useEffect(() => {
    document.cookie = `redirect_to=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }, []);


  const dataToSend = useMemo(() => isLoggedIn ? wishlist : wishlistData, [wishlistData, wishlist, isLoggedIn]);

  return (
    <section className="py-8">
        {!isLoggedIn && (
          <div className="flex justify-center mb-4">
            <Link to="/account/login" onClick={() => {
              document.cookie = `redirect_to=/checkout/wishlist`;
            }} className="btn-white !px-15 uppercase !text-sm">Login to save wishlist</Link>
          </div>
        )}
        <div className="container mx-auto grid md:grid-cols-2 grid-cols-1 gap-3 ">
          {dataToSend.length > 0 ? (
            dataToSend.map((product) => {
              const simplifiedProperties = product.properties.reduce((acc, { key, value }) => {
                acc[key] = value;
                return acc;
              }, {} as Record<string, string>);

              return (
                <div key={product.variant_id}>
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
});

export default memo(ProfileWishlist);