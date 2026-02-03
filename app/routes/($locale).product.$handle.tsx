import { useLoaderData } from 'react-router';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import ProductDetails from '~/components/Product/ProductDetails';
import Breadcrumb from '~/components/Common/Breadcrumb';
import UspIcons from '~/components/Homepage/UspIcons';
import ProductGallery from '~/components/Product/ProductGallery';
import ProductSpecs from '~/components/Product/ProductSpecs';
import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router';

import TopStickBar from '~/components/Common/TopStickBar';
import ImageTab from '~/components/Product/ImageTab';
import ProductImagesMobile from '~/components/Product/ProductImageMobile';
import ReviewBox from '~/components/Product/ReviewBox';
import RelatedMatchingProducts from '~/components/Product/RelatedMatchingProducts';
import SeenOn from '~/components/Product/SeenOnSection';
import MobileOptionAccordion from '~/components/Product/MobileOptionsAccordion';
import { TrustpilotProductReviews } from '~/components/Product/ProductReview';
import type { Route } from './+types/($locale).product.$handle';

/**
 * @type {Route.MetaFunction}
 */
export const meta: Route.MetaFunction = ({ data }) => {
  const canonicalUrl = data?.product?.seo?.canonical || `/products/${data?.product?.handle}`;

  return [
    {
      title: data?.product?.seo?.title || `${data?.product?.title ?? ''} | Abelini`,
    },
    {
      name: 'description',
      content: data?.product?.seo?.description || data?.product?.description || 'Abelini is UK\'s leading online Jewellery store for Diamond Engagement Rings, Earrings, Bracelets, Pendants, Necklaces and Diamond Rings.',
    },
    {
      rel: 'canonical',
      href: canonicalUrl,
    },
    ...(data?.product?.seo?.noindex
      ? [
        {
          name: 'robots',
          content: 'noindex, nofollow',
        },
      ]
      : []),
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return { ...deferredData, ...criticalData };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({ context, params, request }: Route.LoaderArgs) {
  const { handle } = params;
  const { storefront, env } = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const API_TOKEN = env?.SWAGGER_API_AUTH;
  if (!API_TOKEN) {
    throw new Error('SWAGGER_API_AUTH environment variable is not set');
  }

  // Fetch ERP data and product data in parallel
  const [erpData, selectedOptions] = await Promise.all([
    fetchERPData(env, handle, API_TOKEN),
    Promise.resolve(getSelectedProductOptions(request)),
  ]);

  if (!erpData.shopify_id) {
    throw new Response('Product not found in ERP', { status: 404 });
  }

  const productGid = `gid://shopify/Product/${erpData.shopify_id}`;

  const { product } = await storefront.query(PRODUCT_QUERY, {
    variables: {
      id: productGid,
      selectedOptions,
    },
  });

  if (!product?.id) {
    throw new Response('Product not found in Shopify', { status: 404 });
  }

  return {
    product,
  };
}

/**
 * Fetch ERP data for the product
 */
async function fetchERPData(env: any, handle: string, apiToken: string) {
  const erpResponse = await fetch(
    `${env?.SWAGGER_API_URL}api/seo_url_shopify_id.php`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({
        handle: 'de_staging',
        keyword: handle,
        key: 'product_id',
      }),
    },
  );

  if (!erpResponse.ok) {
    throw new Error(`ERP API failed: ${erpResponse.statusText}`);
  }

  return (await erpResponse.json()) as { shopify_id?: string };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({ context, params }: Route.LoaderArgs) {
  // Put any API calls that are not critical to be available on first page render
  // For example: related products, matching products, reviews

  // You can add deferred queries here for:
  // - Related products
  // - Product recommendations
  // - Reviews
  // - Social proof data

  return {};
}

export default function ProductDetail() {
  const { product } = useLoaderData<typeof loader>();

  console.log("product", product);

  const location = useLocation();

  // Initialize selected options from URL search params or first variant
  const [selectedOptions, setSelectedOptions] = useState(() => {
    const params = new URLSearchParams(location.search);
    const initial: Record<string, string> = {};

    // Get options from the first available variant
    const defaultOptions = product.selectedOrFirstAvailableVariant?.selectedOptions || [];

    // Also consider product defaults for non-variant options if any
    product.options?.forEach((opt: any) => {
      const urlValue = params.get(opt.name);
      if (urlValue) {
        initial[opt.name] = urlValue;
      } else {
        const defaultVal = defaultOptions.find((o: any) => o.name === opt.name)?.value;
        if (defaultVal) {
          initial[opt.name] = defaultVal;
        } else if (opt.optionValues?.length > 0) {
          initial[opt.name] = opt.optionValues[0].name;
        }
      }
    });

    return initial;
  });

  // Find the variant matching the current selected options
  const selectedVariant = useMemo(() => {
    if (!product.variants?.nodes) return product.selectedOrFirstAvailableVariant;

    const variant = product.variants.nodes.find((v: any) => {
      return v.selectedOptions.every((opt: any) => {
        const selectedValue = selectedOptions[opt.name];
        return selectedValue && selectedValue.toLowerCase() === opt.value.toLowerCase();
      });
    });

    return variant || product.selectedOrFirstAvailableVariant;
  }, [product.variants?.nodes, selectedOptions, product.selectedOrFirstAvailableVariant]);


  // Handle option change (internal state only, no URL update as requested)
  const handleOptionChange = (name: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [name]: value }));
  };

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });


  const formattedSku = formatSku(selectedVariant?.sku);

  // Extract metafields for easier access
  const metafields = extractMetafields(product.metafields);

  // Logic to get dynamic specs
  const getSelectedOption = (name: string) =>
    selectedOptions[name] ||
    selectedVariant?.selectedOptions?.find((o: any) => o.name === name)?.value || '';


  const getTagValue = (options: string[]) =>
    product.tags?.find((tag: string) => options.includes(tag)) || '';

  // Helper to format metal name (e.g., "9K White Gold" stays as is)
  const formatMetal = (metal: string) => {
    return metal; // Keep the full metal name as provided
  };

  // Extract setting type from tags
  const settingType = getTagValue(['4 Prong', '6 Prong', 'Bezel', 'Low Set', 'Basket', 'Tiffany', 'Cathedral']);

  // Get selected options
  const shape = getSelectedOption('Shape');
  const metal = formatMetal(getSelectedOption('Metal'));
  const stoneType = getSelectedOption('Stone type');

  // Extract unique word (like "Brilliant Cut")
  const uniqueWord = getTagValue(['Brilliant Cut', 'Princess Cut', 'Emerald Cut']);

  // Extract style
  const style = getTagValue(['Classic Solitaire', 'Halo', 'Vintage', 'Trilogy', 'Modern']);

  // Extract earring type (if applicable)
  const earringType = getTagValue(['Stud', 'Hoop', 'Drop', 'Cluster']);

  // Get category from metafield or product type
  let category = product.productType || 'Engagement Rings';
  if (metafields.product_category_name) {
    try {
      const parsed = JSON.parse(metafields.product_category_name);
      if (Array.isArray(parsed) && parsed.length > 0) {
        category = parsed[0];
      } else if (typeof parsed === 'string') {
        category = parsed;
      }
    } catch (e) {
      category = metafields.product_category_name;
    }
  }

  // Build dynamic title in the format: [Setting Type] [Shape] [Metal] [Stone Type] [Unique Word] [Style] [Earring Type] [Category]
  const dynamicTitle = buildProductTitle({
    settingType,
    shape,
    metal,
    stoneType,
    uniqueWord,
    style,
    earringType,
    category,
  });

  // Debug logging
  console.log('Dynamic Title Components:', {
    settingType,
    shape,
    metal,
    stoneType,
    uniqueWord,
    style,
    earringType,
    category,
    finalTitle: dynamicTitle,
  });

  // Generate breadcrumbs using dynamic components
  const breadcrumbs = generateBreadcrumbs(category, dynamicTitle || product.title);

  const productOptionGroups = product.options
    ?.filter((opt: any) => ['Setting Style', 'Band Style', 'Shank Width'].includes(opt.name))
    .map((opt: any) => ({
      key: opt.name.toLowerCase().replace(/\s+/g, '-'),
      label: opt.name,
      name: `option[${opt.id}]`,
      options: opt.optionValues.map((val: any) => ({
        id: val.name, // Use name as ID for easier matching
        title: val.name,
        img: val.swatch?.image?.previewImage?.url || '/assets/images/icons/setpln_ww.svg',
        inputValue: val.name,
      })),
      info: opt.name === 'Shank Width' ? {
        href: 'https://www.abelini.com/index.php?route=information/information|popUp&name=shank_width_popup',
        text: 'How to Choose?',
      } : undefined,
    }));


  const productSpecs = [
    { key: 'style', label: 'Style', value: product.vendor || 'Abelini' },
    { key: 'metal', label: 'Metal', value: getSelectedOption('Metal') },
    { key: 'stone-type', label: 'Stone Type', value: getSelectedOption('Stone type') },
    { key: 'shape', label: 'Shape', value: getSelectedOption('Shape') },
    { key: 'carat', label: 'Carat', value: getTagValue(product.tags) }, // Simplified carat extraction
    { key: 'clarity', label: 'Clarity', value: getTagValue(['IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'I1']) },
    { key: 'colour', label: 'Colour', value: getTagValue(['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S']) },
    { key: 'cut', label: 'Cut', value: getTagValue(['Excellent', 'Very Good', 'Good', 'Fair']) },
    { key: 'certificate', label: 'Certificate', value: getTagValue(['GIA', 'IGI', 'ABELINI']) },
  ].filter(spec => spec.value);

  const priceAmount = parseFloat(selectedVariant?.price?.amount || '0');
  const currencySymbol = selectedVariant?.price?.currencyCode === 'GBP' ? '£' : '$';

  // Example calculation for high street and our price if not provided
  const salePrice = `${currencySymbol}${priceAmount.toFixed(0)}`;
  const ourPrice = `${currencySymbol}${(priceAmount * 1.15).toFixed(0)}`;
  const highStreetPrice = `${currencySymbol}${(priceAmount * 1.8).toFixed(0)}`;

  return (
    <>
      <TopStickBar />
      <section id="product-detail">
        <div className="max-w-285 mx-auto">
          <Breadcrumb items={breadcrumbs as any} />
          <div className="flex flex-col lg:flex-row gap-4 md:mt-2">
            <ProductGallery
              imageSrc={selectedVariant?.image?.url || product.featuredImage?.url || '/assets/images/ring.webp'}
              imageAlt={selectedVariant?.image?.altText || product.title}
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
            <ImageTab />
            <MobileOptionAccordion
              selectedOptions={selectedOptions}
              onOptionChange={handleOptionChange}
            />


            <div className="flex-1">
              <ProductDetails
                title={dynamicTitle || product.title}
                sku={formattedSku}
                reviewsText="12000+ Customer Reviews"
                rating={5}
                highStreetPrice={highStreetPrice}
                ourPrice={ourPrice}
                salePrice={salePrice}
                productOptions={productOptions}
                productOptionGroups={productOptionGroups}
                selectedOptions={selectedOptions}
                onOptionChange={handleOptionChange}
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
          {/* Product description */}
          <div className="flex-1 px-[15px]">
            <div className="flex justify-between flex-col md:flex-row md:items-center gap-2">
              <h2 className="text-2xl capitalize font-medium leading-1.2 text-[#111]">
                Product Description
              </h2>
              <p className="text-sm leading-6">
                <span className="text-[#BF8F5F]! mr-1">Reference Code:</span>
                {formattedSku || 'N/A'}
              </p>
            </div>

            <div
              className="text-[#626262] text-[12.8px] pt-2 leading-[1.5] pb-4"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            />

            {/* Product information and product dimensions */}
            <div className="flex flex-wrap justify-between gap-4">
              <div className="w-full flex flex-col md:flex-row md:justify-between gap-2 md:gap-0">
                <div className="w-full md:w-1/2">
                  <ProductSpecs
                    heading="Products Information"
                    specs={productSpecs as any}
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
                <p className="text-[#BF8F5F] capitalize text-[14px] my-2">Similar Items</p>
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
                  <a className="hover:text-[#bf8f5f] underline" href="/round-engagement-rings">
                    Round Engagement Rings
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Product Review */}
          <div className="flex-1 px-[15px]">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl mb-4">Product Review</h2>
            </div>
            <div className="w-full">
              <div className="h-[500px] overflow-auto rounded-md">
                {/* <iframe
                  title="Customer reviews powered by Trustpilot"
                  loading="lazy"
                  src={`https://widget.trustpilot.com/trustboxes/5717796816f630043868e2e8/index.html?templateId=5717796816f630043868e2e8&businessunitId=5982fc490000ff0005a809d7#locale=en-US&styleHeight=500px&styleWidth=100%25&theme=light&name=${encodeURIComponent(product.title)}&sku=${formattedSku}&textColor=%23191919&starColor=%2300b67a&fullwidth=false&noReviews=hide`}
                  style={{
                    position: 'relative',
                    height: '500px',
                    width: '100%',
                    borderStyle: 'none',
                    display: 'block',
                    overflow: 'hidden',
                  }}
                /> */}
                <TrustpilotProductReviews
                  productName="Solitaire Engagement Rings Platinum / Rose / White Gold Brilliant Cut Diamond"
                  sku="RINE3170"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <ReviewBox />

      <RelatedMatchingProducts
        relatedProducts={[
          {
            id: '1',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '2',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '3',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '4',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
        ]}
        matchingProducts={[
          {
            id: '1',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '2',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '3',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
          {
            id: '4',
            name: '4 Prong Round Diamond White Gold / Platinum Engagement Ring',
            price: '£377',
            image: '/assets/images/setpln_bandpln_shnkstd_none_med_ww_di_rnd_m0001.webp',
            href: '',
          },
        ]}
      />
      <SeenOn />

      {/* Analytics tracking */}
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price?.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </>
  );
}

/**
 * Helper function to extract metafields into a more usable format
 */
export function extractMetafields(metafields: any[]) {
  if (!metafields) return {};

  return metafields.reduce((acc, metafield) => {
    if (metafield?.key) {
      acc[metafield.key] = metafield.value;
    }
    return acc;
  }, {} as Record<string, any>);
}

/**
 * Helper function to build dynamic product title
 * Format: [Setting Type] [Shape] [Metal] [Stone Type] [Unique Word] [Style] [Earring Type] [Category]
 */
export function buildProductTitle(params: {
  settingType?: string;
  shape?: string;
  metal?: string;
  stoneType?: string;
  uniqueWord?: string;
  style?: string;
  earringType?: string;
  category?: string;
}) {
  return [
    params.settingType,
    params.shape,
    params.metal,
    params.stoneType,
    params.uniqueWord,
    params.style,
    params.earringType,
    params.category,
  ]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Helper function to generate breadcrumbs from product data
 */
export function generateBreadcrumbs(category: string, title: string) {
  return [
    { label: 'Home', href: '/' },
    {
      label: category,
      href: `/${category.toLowerCase().replace(/\s+/g, '-')}`,
    },
    { label: title },
  ];
}

/**
 * Helper function to format SKU
 * RINE3170_9KW_MSNT_EMR -> RINE3170-MSNT-EMR
 */
export function formatSku(sku: string | undefined | null) {
  if (!sku) return '';
  const parts = sku.split('_');
  if (parts.length > 2) {
    // Remove the 2nd part (metal type) and join others with '-'
    const newParts = [parts[0], ...parts.slice(2)];
    return newParts.join('-');
  }
  return sku.replace(/_/g, '-');
}

// GraphQL Fragments
const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariantDetail on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
`;

const PRODUCT_FRAGMENT = `#graphql
  fragment ProductDetail on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    productType
    tags
    availableForSale
    createdAt
    updatedAt
    
    encodedVariantExistence
    encodedVariantAvailability
    
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariantDetail
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    
    selectedOrFirstAvailableVariant(
      selectedOptions: $selectedOptions
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      ...ProductVariantDetail
    }
    
    adjacentVariants(selectedOptions: $selectedOptions) {
      ...ProductVariantDetail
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
    
    variants(first: 250) {
      nodes {
        ...ProductVariantDetail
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
        { namespace: "custom", key: "product_category_name" }
      ]
    ) {
      id
      namespace
      key
      type
      value
    }
    
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
`;

const PRODUCT_QUERY = `#graphql
  query ProductDetail(
    $country: CountryCode
    $id: ID!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(id: $id) {
      ...ProductDetail
    }
  }
  ${PRODUCT_FRAGMENT}
`;