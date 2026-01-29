import ProductDetails from '~/components/Product/ProductDetails';
import Breadcrumb from '~/components/Common/Breadcrumb';
import UspIcons from '~/components/Homepage/UspIcons';
import ProductGallery from '~/components/Product/ProductGallery';
import ProductSpecs from '~/components/Product/ProductSpecs';
import TopStickBar from '~/components/Common/TopStickBar';
import ImageTab from '~/components/Product/ImageTab';
import ProductImagesMobile from '~/components/Product/ProductImageMobile';
import ReviewBox from '~/components/Product/ReviewBox';
import RelatedMatchingProducts from '~/components/Product/RelatedMatchingProducts';
import SeenOn from '~/components/Product/SeenOnSection';
import MobileOptionAccordion from '~/components/Product/MobileOptionsAccordion';
import type { Route } from './+types/($locale).product.$handle';
import { useLoaderData } from 'react-router';

type Props = {};

export const meta: Route.MetaFunction = ({ data, location }) => {
  // Use canonical URL from loader data, or construct from location
  const canonicalUrl = data?.product.seo?.canonical || location.pathname;

  return [
    {
      title: data?.product.seo?.title || 'Abelini - Buy Diamond Jewellery Online | UK Jewellers - Abelini',
    },
    {
      name: 'description',
      content: data?.product.seo?.description || 'Abelini is UK\'s leading online Jewellery store for Diamond Engagement Rings, Earrings, Bracelets, Pendants, Necklaces and Diamond Rings. All our jewellery is made in a well-established workshop by our in-house craftsmen.',
    },
    {
      rel: 'canonical',
      href: canonicalUrl,
    },
    ...(data?.product.seo?.noindex
      ? [
        {
          name: 'robots',
          content: 'noindex, nofollow',
        },
      ]
      : []),
  ];
};

// export async function loader({ context, params }: Route.LoaderArgs) {
//   const { handle } = params;
//   const { storefront, env } = context;

//   if (!handle) {
//     throw new Response('Product handle missing', { status: 400 });
//   }

//   const API_TOKEN = env?.SWAGGER_API_AUTH;
//   if (!API_TOKEN) {
//     throw new Error('SWAGGER_API_AUTH environment variable is not set');
//   }

//   const erpResponse = await fetch(
//     `${env?.SWAGGER_API_URL}api/seo_url_shopify_id.php`,
//     {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         Authorization: `Bearer ${API_TOKEN}`,
//       },
//       body: JSON.stringify({
//         handle: 'de_staging',
//         keyword: handle,
//         key: 'product_id',
//       }),
//     },
//   );


//   if (!erpResponse.ok) {
//     throw new Error(`ERP API failed: ${erpResponse.statusText}`);
//   }

//   const erpData = (await erpResponse.json()) as {
//     shopify_id?: string;
//   };

//   console.log("ERP Data:", erpData);
//   if (!erpData.shopify_id) {
//     throw new Response('Product not found in ERP', { status: 404 });
//   }


//   const productGid = `gid://shopify/Product/${erpData.shopify_id}`;

//   const { product } = await storefront.query(PRODUCT_FULL_DETAILS_QUERY, {
//     variables: {
//       id: productGid,
//     },
//   });

//   if (!product) {
//     throw new Response('Product not found in Shopify', { status: 404 });
//   }

//   return {
//     product,
//   };
// }

const ProductDetail = (props: Props) => {
  // const { product } = useLoaderData<typeof loader>();
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Engagement Rings', href: '/engagement-rings' },
    { label: 'Classic Solitaire', href: '/solitaire-engagement-rings' },
    {
      label:
        'Low Set Round 9k White Gold Lab Grown Diamond Classic Solitaire Engagement Rings',
    },
  ];

  return (
    <>
      {/* <pre>{JSON.stringify(product, null, 4)}</pre> */}
      <TopStickBar />
      <section id="product-detail">
        <div className="max-w-285 mx-auto">
          <Breadcrumb items={breadcrumbs} />
          <div className="flex flex-col lg:flex-row gap-4 md:mt-2">
            <ProductGallery
              imageSrc="/assets/images/ring.webp"
              imageAlt="Low set ring"
              mobileTabs={[
                {
                  key: 'images',
                  label: 'Images',
                  iconSrc: '/assets/images/icons/image.svg',
                },
                {
                  key: 'videos',
                  label: 'Videos',
                  iconSrc: '/assets/images/icons/image.svg',
                },
                {
                  key: '360',
                  label: '360',
                  iconSrc: '/assets/images/icons/image.svg',
                },
              ]}
            />
            <ProductImagesMobile />
            {/* Image Tabs  */}
            <ImageTab />

            {/* Mobile Options Accordion */}
            <MobileOptionAccordion />

            {/* <ProductOptionsAccordion/> */}

            <div className="flex-1">
              <ProductDetails
                title={
                  "Low Set Round 9k White Gold Lab Grown Diamond Classic Solitaire Engagement Rings"
                }
                sku="RINE3170-BD-RND"
                reviewsText="12000+ Customer Reviews"
                rating={5}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="!max-w-285 mx-auto">
        <UspIcons />
      </div>

      {/* Product Description And Review */}
      <section className="!max-w-285 mx-auto py-6 md:mb-6! border-t border-t-[#dee2e6]">
        <div className="flex justify-center flex-col md:flex-row gap-6">
          {/* Product description  */}
          <div className="flex-1 px-[15px]">
            {/* heading  */}
            <div className="flex justify-between flex-col md:flex-row  md:items-center gap-2">
              <h2 className="text-2xl capitalize font-medium leading-1.2 text-[#111]">Product Description</h2>
              <p className="text-sm leading-6">
                <span className="text-[#BF8F5F]! mr-1">Reference Code:</span>{" "}RINE3170-LBG
              </p>
            </div>

            <p className="text-[#626262] text-[12.8px] pt-2 leading-[1.5] pb-4">
              {"lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod."}
            </p>

            {/* Product information and product dimensions */}
            <div className="flex flex-wrap justify-between gap-4">
              <div className="w-full flex flex-col md:flex-row md:justify-between gap-2 md:gap-0">
                <div className="w-full md:w-1/2">
                  <ProductSpecs
                    heading="Products Information"
                    specs={[
                      { key: 'style', label: 'Style', value: 'Classic Solitaire' },
                      { key: 'setting', label: 'Setting Type', value: 'Low Set' },
                      { key: 'metal', label: 'Metal', value: '9K White Gold' },
                      { key: 'ring-size', label: 'Ring Size', value: 'M' },
                      { key: 'setting-style', label: 'Setting Style', value: 'Plain' },
                      { key: 'band-style', label: 'Band Style', value: 'Plain' },
                      { key: 'shank-width', label: 'Shank Width', value: 'Standard' },
                      { key: 'stone-type', label: 'Stone Type', value: 'Lab Grown Diamond' },
                      { key: 'shape', label: 'Shape', value: 'Round' },
                      { key: 'carat', label: 'Carat', value: '0.20' },
                      { key: 'clarity', label: 'Clarity', value: 'SI2' },
                      { key: 'colour', label: 'Colour', value: 'I' },
                      { key: 'cut', label: 'Cut', value: 'Good' },
                      { key: 'certificate', label: 'Certificate', value: 'ABELINI' },
                    ]}
                  />
                </div>

                <div className="w-full md:w-1/2">
                  <ProductSpecs
                    heading="Product Dimension"
                    specs={[
                      { key: 'band', label: 'Band Thickness', value: '1.5mm', showInfoIcon: true },
                      { key: 'height', label: 'Setting Height', value: '4.8mm', showInfoIcon: true },
                      { key: 'shoulder', label: 'Shoulder Width', value: '0.9mm', showInfoIcon: true },
                      { key: 'shank', label: 'Shank Width', value: '2.1mm', showInfoIcon: true },
                    ]}
                  />
                </div>
              </div>



              <div className="w-full">
                <p className='text-[#BF8F5F] capitalize text-[14px] my-2'>Similar Items</p>

                <div className="text-[12.8px]">
                  <a
                    className="hover:text-[#bf8f5f] underline"
                    href="/classic-solitaire-engagement-rings"
                  >
                    Classic Solitaire Engagement Rings
                  </a>
                  <span className="mx-1">|</span>
                  <a
                    className="hover:text-[#bf8f5f] underline"
                    href="/white-gold-engagement-rings"
                  >
                    White Gold Engagement Rings
                  </a>
                  <span className="mx-1">|</span>
                  <a
                    className="hover:text-[#bf8f5f] underline"
                    href="/lab-grown-diamond-engagement-rings"
                  >
                    Lab Grown Diamond Engagement Rings
                  </a>
                  <span className="mx-1">|</span>
                  <a
                    className="hover:text-[#bf8f5f] underline"
                    href="/round-engagement-rings"
                  >
                    Round Engagement Rings
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Product Review  */}
          <div className="flex-1 px-[15px]">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl mb-4">Product Review</h2>
            </div>
            <div className="w-full">
              <div className="h-[500px] overflow-auto rounded-md">
                <iframe
                  title="Customer reviews powered by Trustpilot"
                  loading="lazy"
                  src="https://widget.trustpilot.com/trustboxes/5717796816f630043868e2e8/index.html?templateId=5717796816f630043868e2e8&amp;businessunitId=5982fc490000ff0005a809d7#locale=en-US&amp;styleHeight=500px&amp;styleWidth=100%25&amp;theme=light&amp;name=Solitaire%20Engagement%20Rings%20Platinum%20%2F%20Rose%20%2F%20White%20Gold%20Brilliant%20Cut%20Diamond&amp;sku=RINE3170&amp;textColor=%23191919&amp;starColor=%2300b67a&amp;fullwidth=false&amp;noReviews=hide"
                  style={{
                    position: 'relative',
                    height: '500px',
                    width: '100%',
                    borderStyle: 'none',
                    display: 'block',
                    overflow: 'hidden',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Review Box  */}
      <ReviewBox />

      <RelatedMatchingProducts
        relatedProducts={[
          { id: "1", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "2", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "3", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "4", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },

        ]}
        matchingProducts={[
          { id: "1", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "2", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "3", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" },
          { id: "4", name: "4 Prong Round Diamond White Gold / Platinum Engagement Ring", price: "£377", image: "/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp", href: "" }

        ]}
      />
      <SeenOn />
    </>
  );
};

export default ProductDetail;

export const PRODUCT_FULL_DETAILS_QUERY = `#graphql
  query ProductFullDetails{
    product(id: "gid://shopify/Product/8676188848151") {
      id
      title
      handle
      description
      descriptionHtml
      vendor
      productType
      tags
      availableForSale
      createdAt
      updatedAt

      seo {
        title
        description
      }

      featuredImage {
        id
        url
        altText
        width
        height
      }

      images(first: 20) {
        nodes {
          id
          url
          altText
          width
          height
        }
      }

      options {
        id
        name
        values
      }

      variants(first: 50) {
        nodes {
          id
          title
          sku
          availableForSale
          selectedOptions {
            name
            value
          }
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          image {
            url
            altText
          }
        }
      }

      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
        maxVariantPrice {
          amount
          currencyCode
        }
      }

      metafields(
        identifiers: [
          { namespace: "custom", key: "color" }
          { namespace: "custom", key: "option_json" }
          { namespace: "custom", key: "minimum_price_json" }
          { namespace: "custom", key: "breadcrumb" }
        ]
      ) {
        id
        namespace
        key
        type
        value
      }
        
    }
  }
`;
