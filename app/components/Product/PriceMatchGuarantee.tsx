import { Image } from "@shopify/hydrogen";

const PriceMatchGuarantee = () => {
    return (
        <div className="space-y-4 text-[12.8px] max-w-lg">
            <h3 className="text-center text-lg font-medium text-[#111] mb-[10px]">
                Price Match Guarantee*
            </h3>

            <h5 className="text-center text-black font-medium">
                Have you seen a better price? We will not just match it — we will beat it.
            </h5>

            <p className="">
                We are committed to keeping our prices fair and competitive at all times. That is why we regularly compare our prices with competitors, so you don't have to. We are all looking for the best prices, as even saving a few pounds can make a huge difference. That's why if you find a comparable product at a lower price, we'll beat it.</p>

            <ul className="list-disc ml-5 space-y-1">
                <li>Give us a call at +44 (0) 2038051270 or use live chat</li>
                <li>Share the product code and specifications</li>
                <li>Tell us where you spotted it</li>
            </ul>

            <p>
                *Read our{' '}
                <a
                    href="/terms-of-use#price-match-div"
                    target="_blank"
                    className="underline text-black"
                >
                    terms and conditions
                </a>
            </p>

            <h4 className="font-medium text-lg uppercase font-medium mb-2">How do we do it?</h4>
            <p>
                By buying directly from manufacturers online, you can save up to 70%
                compared to high-street jewellers.
            </p>

            <h4 className="font-medium text-lg uppercase mb-2">A Unique Approach</h4>
            <p>
                We pride ourselves on offering enduring quality at fair prices; shopping is just better that way, isn't it?
            </p>
            <p>
                After we combine all these steps, you'll have our unique approach to luxury jewellery: enduring quality at fair everyday prices up to 70% less than on the High Street.

            </p>

            <Image
                src="/assets/images/abelini_value_chain.png"
                alt="Value chain"
                loading="lazy"
                className="mx-auto"
            />

            <p>You'll notice that we buy directly from the manufacturer, which is the key to our unique combination of fair prices and exemplary quality. Here are just a few of the reasons why the Abelini approach is transforming the industry:</p>

            <ul className="list-disc ml-5 space-y-2">
                <li>We can handpick all of our diamonds ourselves through our local buying offices. This not only removes the cost of the middlemen but also allows us to adhere to our exacting quality standards.</li>
                <li>We have the experience and knowledge to buy in bulk strategically. When we discover something worthy of our standards, we buy it in bulk and leverage our buying power to negotiate a substantial discount.</li>
                <li>We develop personal relationships with all of our suppliers, just like we do with our customers. This allows us to get first refusal on new shipments and negotiate fair prices for our customers.</li>
                <li>We know the importance of lean operating costs. There are no unnecessary purchases and outlays, which is exactly what we need to create beautiful pieces at a fair price, pieces you'll treasure for a lifetime.</li>
            </ul>
        </div>
    );
};

export default PriceMatchGuarantee;
