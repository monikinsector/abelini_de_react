import { Image } from "@shopify/hydrogen"
import { useEffect, useState } from "react"
import DeleteConfirmModal from "./DeleteConfirmModal"
import { calculatePrice, type WishlistItemSimplified } from "./wishlist.data";
import { useNavigate } from "react-router";

function WishlistProductCard({data}: {data: WishlistItemSimplified}) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [price, setPrice] = useState("");
  const navigate = useNavigate();


  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDeleteModalOpen(false);
  };

  useEffect(() => {
    calculatePrice(data.properties['_price_param']).then((result: any) => {
      console.log("result", result)
      if(result.success){
        console.log("result.data", result.data)
        setPrice(`$${result.data.product.price.toFixed(2)}`)
      }else{
        console.error("Error calculating price:", result.error)
      }
    });
  }, [])


  return (
    <div className="col-span-1 pb-20">
        <div className="flex md:flex-nowrap flex-wrap justify-center">
            <Image loading="lazy" src={data.properties['_Product Image']} alt={data.properties['_style_name']} width={340}/>
            <div>
                <h3 className="font-semibold text-[14px]">{data.properties['_Product Title']}</h3>
                <p className="text-primary text-p-13">Setting Style: Low Set</p>
                <p className="text-primary text-p-13">Band Style: Plain</p>
                <p className="text-primary text-p-13">Shank Width: Standard</p>
                <p className="text-primary text-p-13">Metal : {data.properties['Metal']}</p>
                <p className="text-primary text-p-13">Stone Type: {data.properties['Stone Type']}</p>
                <p className="text-primary text-p-13">Shape : {data.properties['Shape']}</p>
                <p className="text-primary text-p-13">Carat : {data.properties['Carat']}</p>
                <p className="text-primary text-p-13">Clarity : {data.properties['Clarity']}</p>
                <p className="text-primary text-p-13">Colour : {data.properties['Colour']}</p>
                <p className="text-primary text-p-13">Certificate : {data.properties['Certificate']}</p>
                <p className="text-primary text-p-13">Ring Size : {data.properties['Ring Size']}</p>
                {price && <h5 className="font-semibold text-[14px]">Price: {price}</h5>}
            </div>
        </div>
        <div className="flex mt-4 items-center gap-3 justify-center md:justify-start">
            <button className="cursor-pointer" onClick={handleDeleteClick}>
              <Image src="/assets/images/icons/delete.svg" alt="Delete" width={20}/>
            </button>
            <button className="cursor-pointer bg-primary text-white py-1 px-4 font-semibold rounded-[24px] hover:bg-white hover:text-primary border border-primary">Change</button>
            <button className="cursor-pointer bg-[#f59f1d] border border-[#f59f1d] hover:bg-[#c68517] hover:border-[#c68517] text-primary py-1 px-4 font-semibold rounded-[24px]">Add To Cart</button>
        </div>

        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseModal}
          id={data.variant_id}
        />
    </div>
  )
}

export default WishlistProductCard