import { Image } from "@shopify/hydrogen"
import { useState } from "react"
import DeleteConfirmModal from "./DeleteConfirmModal"

function WishlistProductCard() {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    // Add your delete logic here
    console.log('Product removed from wishlist');
    setIsDeleteModalOpen(false);
  };

  const handleCloseModal = () => {
    setIsDeleteModalOpen(false);
  };

  return (
    <div className="col-span-1 pb-20">
        <div className="flex md:flex-nowrap flex-wrap justify-center">
            <Image loading="lazy" src="/assets/images/ring.webp" alt="Ring" width={340}/>
            <div>
                <h3 className="font-semibold text-[14px]">4 Prong Lab Grown Diamond Ring Testing Testing Testing</h3>
                <p className="text-primary text-p-13">Setting Style: Low Set</p>
                <p className="text-primary text-p-13">Band Style: Plain</p>
                <p className="text-primary text-p-13">Shank Width: Standard</p>
                <p className="text-primary text-p-13">Metal : 9K White Gold</p>
                <p className="text-primary text-p-13">Stone Type: Lab Grown Diamond</p>
                <p className="text-primary text-p-13">Shape : Oval</p>
                <p className="text-primary text-p-13">Carat : 0.20</p>
                <p className="text-primary text-p-13">Clarity : SI2</p>
                <p className="text-primary text-p-13">Colour : I</p>
                <p className="text-primary text-p-13">Certificate : ABELINI</p>
                <p className="text-primary text-p-13">Ring Size : M</p>
                <h5 className="font-semibold text-[14px]">Price: $1,008</h5>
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
          onConfirm={handleConfirmDelete}
        />
    </div>
  )
}

export default WishlistProductCard