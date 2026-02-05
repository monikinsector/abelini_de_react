import { topbarIconContent } from './common.data';
import { Link, useLoaderData } from 'react-router';
import { Image } from '@shopify/hydrogen';

export type TopbarIconContentData = "Phone" | "Location" | "Abelini" | "Login" | "Wish List" | "Cart" | "Account" | "Chat";
type TopbarIconContentProps = {
    data: TopbarIconContentData[];
    isDesktop: boolean;
    phone?: string;
};

function TopbarIconContent({data, isDesktop, phone}: Readonly<TopbarIconContentProps>) {
  const {totalCartQuantity} = useLoaderData<{totalCartQuantity: number}>();
  return (
        data.map((item) => {
            const {name, icon, mobileIcon, href, id} = topbarIconContent[item];
            const isPhone = item == "Phone";
            return (
                <Link key={id} to={isPhone  ? `tel:${phone}` : href} className="flex items-center gap-1">
                    <Image src={isDesktop ? icon : mobileIcon} alt={name} className="!w-5"/>
                    {isDesktop &&
                        <p>{isPhone ? phone : name}</p>
                    }
                    {item === "Cart" &&
                        <p>({totalCartQuantity})</p>
                    }
                </Link>
            )
        })
  )
}

export default TopbarIconContent