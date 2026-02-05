import { Image } from "@shopify/hydrogen";
import { Link } from "react-router";

function FeatureHeader({trustpilotText}: Readonly<{trustpilotText: string}>) {
    return (
      <div className="w-full bg-[#F3E7D7]">
        <div className="mx-auto max-w-5xl px-4">
          <div className="w-full flex justify-between py-3 px-2">
            <Link to="/return-and-exchange" className="text-[#343a40] text-p-14 md:block hidden">
            100% Money Back Guarantee
            </Link>
            <Link to="https://uk.trustpilot.com/review/abelini.com" target="_blank" className="flex justify-between items-center md:w-auto w-full">
              <Image src="/assets/images/icons/phone.svg" alt="Phone" width={18} className="block md:hidden"/>
              <p className="text-[#343a40] text-p-14 flex items-center gap-2">{trustpilotText} <Image src="/assets/images/icons/trustpilot.svg" alt="Trustpilot" className="!w-4"/> Trustpilot</p>
              <Image src="/assets/images/icons/location.svg" alt="Location" width={18} className="block md:hidden"/>
            </Link>
            <Link to="/fair-price-guarantee" className="text-[#343a40] text-p-14 md:block hidden">
            Fairly Priced Diamonds
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  export default FeatureHeader;
  
  