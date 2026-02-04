import { Image } from "@shopify/hydrogen";
import { Link } from "react-router";
import { storeLocations } from "./Data/homepage.data";
import { commonText } from "./Data/common.data";

const OurStores = () => {
  
  return (
    <section className="flex flex-col justify-center items-center bg-bg-primary">
      <div className="container lg:px-6 px-4 my-10 flex flex-col items-center">
        <div className="flex justify-center flex-col items-center w-full lg:w-10/12 mb-12">
          <h2 className="lg:text-h2 text-h2-m lg:leading-h2 leading-h2-m font-bold text-primary mb-4 tracking-wider">{commonText.textOurStores}</h2>
          <p className="text-p-14 font-light tracking-wider text-center">
            {commonText.textOurStoresParagraph}
          </p>
        </div>
        <div className="mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {storeLocations.map((store, index) => {
              return (
                <div
                  key={store.id}
                  className="flex flex-col items-center text-center h-full lg:order-1 order-2 gap-4"
                >
                  <Image
                    src={store.image}
                    alt={store.country}
                    width={48}
                    className="mx-auto"
                  />

                  {/* Address: reserved height */}
                  <p className="text-p-14 font-light lg:min-h-[2.5rem]">
                    {store.address}
                  </p>

                  {/* Country: same horizontal line across cards */}
                  <p className="text-p-14 font-light">
                    {store.country}
                  </p>

                  {/* Button: same baseline */}
                  <Link className="btn-black" to={store.link}>
                    {store.isLaunched ? "Book An Appointment" : "Launching Soon"}
                  </Link>
                </div>
              );
            })}

          <div className="lg:order-2 order-1 col-span-1">
            <Image src={"/assets/images/rutvi_img.jpg"} alt="Rutvi Image" className="object-cover h-[218px]"/>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
export default OurStores;
