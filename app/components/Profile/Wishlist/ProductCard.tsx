import { Image } from "@shopify/hydrogen"
import { useEffect, useMemo, useState } from "react"
import DeleteConfirmModal from "./DeleteConfirmModal"
import { calculatePrice, type WishlistItemSimplified } from "./wishlist.data";
import { Link } from "react-router";
import {useCart} from '@shopify/hydrogen-react';


function WishlistProductCard({data}: {data: WishlistItemSimplified}) {
  const {linesAdd, status} = useCart();
  const cart = useCart();

  console.log("cart =>", cart)

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [price, setPrice] = useState("");

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDeleteModalOpen(false);
  };

  useEffect(() => {
    // console.log("data.properties['_price_param']", data.properties['_price_param'])
    calculatePrice(data.properties['_price_param']).then((result: any) => {
      if(result.success){
        setPrice(`$${result.data.product.price.toFixed(2)}`)
      }else{
      }
    });
  }, [])
  
  const dataKeysToShow = ["Metal", "Stone Type", "Shape", "Carat", "Clarity", "Colour", "Certificate", "Ring Size", "Setting Style", "Band Style", "Shank Width"];
  const dataKeysToShowWithValues = useMemo(() => {
    return dataKeysToShow.filter((key) => data.properties[key]).map((key) => {
      return {
        key,
        value: data.properties[key]
      }
    })
  }, [data.properties])

  const handleAddToCart = () => {
    try{
      linesAdd([
        {
          merchandiseId: data.variant_id,
          quantity: 1,
        },
      ])
    }catch(error){
      console.error("Error adding to cart =>", error)
    }
  }



  console.log("Data =>", data)


  return (
    <div className="col-span-1 pb-20">
        <div className="flex md:flex-nowrap flex-wrap justify-center">
            <Image loading="lazy" src={data.properties['_Product Image']} alt={data.properties['_style_name']} width={340}/>
            <div>
                <h3 className="font-semibold text-[14px]">{data.properties['_Product Title']}</h3>
                {dataKeysToShowWithValues.map((item) => (
                  <p className="text-primary text-p-13">{item.key}: {item.value}</p>
                ))}
                {price && <h5 className="mt-2 font-semibold text-[14px]">Price: {price}</h5>}
            </div>
        </div>
        <div className="flex mt-4 items-center gap-3 justify-center md:justify-start">
            <button className="cursor-pointer" onClick={handleDeleteClick}>
              <Image src="/assets/images/icons/delete.svg" alt="Delete" width={20}/>
            </button>
            <Link to={data.properties['_Product URL']} className="cursor-pointer bg-primary text-white py-1 px-4 font-semibold rounded-[24px] hover:bg-white hover:text-primary border border-primary">Change</Link>
            <button className="cursor-pointer bg-[#f59f1d] border border-[#f59f1d] hover:bg-[#c68517] hover:border-[#c68517] text-primary py-1 px-4 font-semibold rounded-[24px]" onClick={handleAddToCart}>Add To Cart</button>
        </div>

        {isDeleteModalOpen && (
        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseModal}
          id={data.variant_id}
        />
        )}
    </div>
  )
}

export default WishlistProductCard