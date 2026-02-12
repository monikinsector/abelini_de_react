// Helper to fetch URLs for write_url.php
async function fetchWriteUrl(requestBody, swaggerApiUrl, swaggerApiAuth) {
  try {
    const res = await fetch(`${swaggerApiUrl}api/write_url.php`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'accept-language': 'en-US,en;q=0.9',
        'authorization': `Bearer ${swaggerApiAuth}`,
        'cache-control': 'no-cache',
        'content-type': 'application/json',
        'pragma': 'no-cache',
      },
      body: JSON.stringify(requestBody),
    });
    const json = await res.json();
    let url = json.redirect || json.url || '#';
    url = url.replace(/^https?:\/\/(www\.)?abelini\.com/, '');
    if (url && !url.startsWith('/')) url = '/' + url;
    return url;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('fetchWriteUrl error:', err);
    return '#';
  }
}
function getActiveFilters(filters, enrichedFiltersWithSelected) {
  let activeFilters = [];
  const activeMetaobjectIds = Array.isArray(filters)
    ? filters.map(f => f.productMetafield?.value).filter(Boolean)
    : [];
  let enriched = Array.isArray(enrichedFiltersWithSelected)
    ? enrichedFiltersWithSelected.map(filter => {
        if (!Array.isArray(filter.values)) return filter;
        return {
          ...filter,
          values: filter.values.map(value => {
            let selected = false;
            if (value.metaobject?.id) {
              selected = activeMetaobjectIds.includes(value.metaobject.id);
            }
            return { ...value, selected };
          })
        };
      })
    : enrichedFiltersWithSelected;
  if (Array.isArray(filters) && Array.isArray(enriched)) {
    for (const filter of enriched) {
      if (!Array.isArray(filter.values)) continue;
      for (const value of filter.values) {
        if (value.metaobject?.id && value.selected) {
          activeFilters.push({
            id: filter.id,
            groupLabel: filter.label,
            value: value.metaobject.id,
            label: value.label,
            metaobject: value.metaobject
          });
        }
      }
    }
  }
  return { activeFilters, enrichedFiltersWithSelected: enriched };
}
async function getMetaobjectFilters(metaobjectIds, args) {
  const metaobjectGids = metaobjectIds.map(id => `gid://shopify/Metaobject/${id}`);
  let filters = undefined;
  let metaobjectsResult = { nodes: [] };
  if (metaobjectGids.length > 0) {
    metaobjectsResult = await args.context.storefront.query(`#graphql\n      query Metaobjects($ids: [ID!]!) {\n        nodes(ids: $ids) {\n          ... on Metaobject {\n            id\n            type\n            fields {\n              key\n              value\n            }\n          }\n        }\n      }\n    `, { variables: { ids: metaobjectGids } });
    const metaobjects = metaobjectsResult?.nodes?.filter(Boolean) || [];
    filters = metaobjects.map((meta_v) => {
      if (meta_v?.type && meta_v?.id) {
        return {
          productMetafield: {
            namespace: 'custom',
            key: meta_v.type,
            value: meta_v.id
          }
        };
      }
      return null;
    }).filter(Boolean);
  }
  return { filters, metaobjectsResult };
}

async function getRingCategoryUrls(openCartCollectionId, ringCategoryData, activeFilterKeys, swaggerApiUrl, swaggerApiAuth) {
  const ringCategories = openCartCollectionId ? (ringCategoryData[openCartCollectionId] || []) : [];
  const filtered = Array.isArray(ringCategories) ? ringCategories.filter(item => item.code && item.code.trim() !== '') : [];
  const promises = filtered.map(item => {
    const groupId = '5';
    const filterId = item.filter_id;
    const selectedFilterKeys = [...activeFilterKeys, `${groupId}.${filterId}`];
    const requestBody = {
      handle: 'de_staging',
      filter_id: selectedFilterKeys.join(','),
      path: openCartCollectionId
    };
    return fetchWriteUrl(requestBody, swaggerApiUrl, swaggerApiAuth);
  });
  return await Promise.all(promises);
}
function getShopifySortKeyAndReverse(sortParam: string, orderParam: string) {
  if (sortParam === 'MANUAL' || sortParam === 'p.sort_order') {
    return { shopifySortKey: 'COLLECTION_DEFAULT', shopifyReverse: false };
  } else if (sortParam === 'BEST_SELLING' || sortParam === 'p.sold') {
    return { shopifySortKey: 'BEST_SELLING', shopifyReverse: false };
  } else if (
    sortParam === 'PRICE_ASC' ||
    (sortParam === 'p.price' && orderParam === 'ASC')
  ) {
    return { shopifySortKey: 'PRICE', shopifyReverse: false };
  } else if (
    sortParam === 'PRICE_DESC' ||
    (sortParam === 'p.price' && orderParam === 'DESC')
  ) {
    return { shopifySortKey: 'PRICE', shopifyReverse: true };
  } else if (
    sortParam === 'CREATED_DESC' ||
    (sortParam === 'p.product_id' && orderParam === 'DESC')
  ) {
    return { shopifySortKey: 'CREATED', shopifyReverse: true };
  }
  return { shopifySortKey: 'COLLECTION_DEFAULT', shopifyReverse: false };
}

function parseFiltersArr(filterParam: string | null) {
  const filtersArr: { groupId: string, filterId: string }[] = [];
  if (filterParam) {
    const filterPairs = filterParam.split('_');
    filterPairs.forEach(pair => {
      const [groupId, filterId] = pair.split('.');
      if (groupId && filterId) {
        filtersArr.push({ groupId, filterId });
      }
    });
  }
  return filtersArr;
}
import {redirect, useLoaderData, useLocation} from 'react-router';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';

import Breadcrumb from '~/components/Common/Breadcrumb';
import { breadcrumbs } from '~/components/Category/Data/category.data';
import Hero from '~/components/Category/Hero';
import AbeliniFeatures from '~/components/Category/AbeliniFeatures';
import RingCategory from '~/components/Category/RingCategory';
import { ringCategoryData } from '~/components/Collection/ringCategoryData';
import ProductsAreaCollection from '~/components/Collection/ProductsAreaCollection';

export const meta = ({data}: {data: any}) => {
  return [{title: `Hydrogen | ${data?.collection.title ?? ''} Collection`}];
};

export async function loader(args: any) {
  const url = new URL(args.request.url);
  const sortParam = url.searchParams.get('sort') || 'MANUAL';
  const orderParam = url.searchParams.get('order') || '';
  const { shopifySortKey, shopifyReverse } = getShopifySortKeyAndReverse(sortParam, orderParam);
  args.sortKey = shopifySortKey;
  args.reverse = shopifyReverse;

  const filterParam = url.searchParams.get('filter_param');
  const filtersArr = parseFiltersArr(filterParam);
  let endCursorParam = url.searchParams.get('endCursor');

  const { params } = args;
  const filter_url = `${params.category || ''}${params.subcategory ? '/' + params.subcategory : ''}`;
  // console.log("filter_url:", filter_url);
  const swaggerApiUrl = args.context.env?.SWAGGER_API_URL;
  const swaggerApiAuth = args.context.env?.SWAGGER_API_AUTH;
  const apiRes = await fetch(`${swaggerApiUrl}api/get_collection_id.php`, {
    method: 'POST',
    headers: {
      'accept': '*/*',
      'accept-language': 'en-US,en;q=0.9',
      'authorization': `Bearer ${swaggerApiAuth}`,
      'cache-control': 'no-cache',
      'content-type': 'application/json',
      'pragma': 'no-cache',
    },
    body: JSON.stringify({ handle: "de_staging", filter_url, filter_param: filterParam }),
  });
  let apiJson;
  const responseText = await apiRes.text(); // Read body ONCE
  if (!apiRes.ok) {
    console.error('API response not OK:', apiRes.status, responseText);
    throw new Error('API error: ' + responseText);
  }
  try {
    apiJson = JSON.parse(responseText);
  } catch (err) {
    console.error('Failed to parse JSON:', err, responseText);
    throw new Error('Invalid JSON from API: ' + responseText);
  }
  console.log('apiJson.status:', apiJson.status);
  console.log('apiJson.data:', apiJson.data);
  console.log('apiJson.data.filter_param:', apiJson.filter_param);
  if (!apiJson?.status || !apiJson?.data?.shopify_id) {
    console.log('API JSON missing fields:', apiJson.status, apiJson.data);
    throw redirect('/404');
  }
  let collectionId = apiJson.data.shopify_id;
  if (!collectionId.startsWith('gid://')) {
    collectionId = `gid://shopify/Collection/${collectionId}`;
  }
  let metaobjectIds = [];
  
  if (apiJson?.data?.filter_param) {
    const paramObj = apiJson.data.filter_param;
    if (Array.isArray(paramObj)) {
      paramObj.forEach(item => {
        if (item && typeof item === 'object' && item.key === 'filter_id' && item.shopify_id) {
          const shopifyId = String(item.shopify_id).trim();
          if (shopifyId !== '') {
            metaobjectIds.push(shopifyId);
          }
        }
      });
    }
  }
  // metaobjectIds.push("190388994071","190387486743","190388305943");
  // console.log("Metaobject IDs:", metaobjectIds);
  const { filters, metaobjectsResult } = await getMetaobjectFilters(metaobjectIds, args);
  args.filters = filters;
  if (endCursorParam) {
    args.endCursor = endCursorParam;
  }
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData({ ...args, collectionId, sortKey: shopifySortKey, reverse: shopifyReverse, filters: args.filters, endCursor: args.endCursor });

  let metaobjectsForFilters = [];
  if (metaobjectsResult?.nodes) {
    metaobjectsForFilters = metaobjectsResult.nodes.filter(Boolean);
  }
  const activeFilterKeys = Array.isArray(metaobjectsForFilters)
    ? metaobjectsForFilters.map(meta_v => {
        let groupId = '';
        let filterId = '';
        if (meta_v && Array.isArray(meta_v.fields)) {
          for (const field of meta_v.fields) {
            if (field.key === 'filter_group_id' || field.key === 'group_id' || field.key === 'groupId') groupId = field.value;
            if (field.key === 'filter_id' || field.key === 'id' || field.key === 'filterId') filterId = field.value;
          }
        }
        if (typeof groupId === 'string' && groupId.includes('.')) {
          groupId = groupId.split('.')[0];
        }
        return groupId && filterId ? `${groupId}.${filterId}` : null;
      }).filter(Boolean)
    : [];
  let openCartCollectionId = apiJson.data?.open_cart_collection_id ?? apiJson.data?.openCartCollectionId;
  if (!openCartCollectionId && criticalData?.openCartCollectionId !== undefined && criticalData?.openCartCollectionId !== null) {
    openCartCollectionId = String(criticalData.openCartCollectionId).trim();
  } else if (openCartCollectionId !== undefined && openCartCollectionId !== null) {
    openCartCollectionId = String(openCartCollectionId).trim();
  }
  let ringCategoryUrls = [];
  try {
    ringCategoryUrls = await getRingCategoryUrls(openCartCollectionId, ringCategoryData, activeFilterKeys, swaggerApiUrl, swaggerApiAuth);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('getRingCategoryUrls error:', err);
    ringCategoryUrls = [];
  }
  let { activeFilters, enrichedFiltersWithSelected } = getActiveFilters(filters, criticalData.filters);
  let activeFilterRemovalUrls = [];
  if (Array.isArray(filters) && Array.isArray(enrichedFiltersWithSelected)) {
    for (let i = 0; i < activeFilters.length; i++) {
      const otherFilters = activeFilters.filter((_, idx) => idx !== i);
      const filterParamArr = otherFilters.map(f => {
        let groupId = f.metaobject?.filter_group_id || f.metaobject?.group_id || f.metaobject?.groupId;
        const filterId = f.metaobject?.filter_id || f.metaobject?.id || f.metaobject?.filterId;
        if (typeof groupId === 'string' && groupId.includes('.')) {
          groupId = groupId.split('.')[0];
        }
        return groupId && filterId ? `${groupId}.${filterId}` : null;
      }).filter(Boolean);
      const requestBody = {
        handle: 'de_staging',
        filter_id: filterParamArr.join(','),
        path: openCartCollectionId
      };
      activeFilterRemovalUrls.push({
        idx: i,
        requestBody
      });
    }
    const removalUrlPromises = activeFilterRemovalUrls.map(({ requestBody }) => fetchWriteUrl(requestBody, swaggerApiUrl, swaggerApiAuth));
    const removalUrls = await Promise.all(removalUrlPromises);
    activeFilters = activeFilters.map((f, idx) => ({ ...f, removalUrl: removalUrls[idx] }));
  }

  
  const filterUrlMap = new Map();
  const filterUrlPromises = [];
  if (Array.isArray(enrichedFiltersWithSelected)) {
    for (const filter of enrichedFiltersWithSelected) {
      if (!Array.isArray(filter.values)) continue;
      for (const value of filter.values) {
        let groupIdRaw = value.metaobject?.filter_group_id || value.metaobject?.group_id || value.metaobject?.groupId;
        const groupId = typeof groupIdRaw === 'string' ? groupIdRaw.split('.')[0] : groupIdRaw;
        const filterIdAttr = value.metaobject?.filter_id || value.metaobject?.id || value.metaobject?.filterId;
        if (groupId && filterIdAttr) {
          const key = `${groupId}.${filterIdAttr}`;
          if (!filterUrlMap.has(key)) {
            let selectedFilterKeys = Array.isArray(activeFilterKeys) ? [...activeFilterKeys] : [];
            selectedFilterKeys.push(`${groupId}.${filterIdAttr}`);
            const requestBody = {
              handle: 'de_staging',
              filter_id: selectedFilterKeys.join(','),
              path: openCartCollectionId
            };
            filterUrlPromises.push(
              fetchWriteUrl(requestBody, swaggerApiUrl, swaggerApiAuth).then(url => filterUrlMap.set(key, url))
            );
          }
        }
      }
    }
  }

  if (filterUrlPromises.length > 0) {
    await Promise.all(filterUrlPromises);
  }
  if (Array.isArray(enrichedFiltersWithSelected)) {
    for (const filter of enrichedFiltersWithSelected) {
      if (!Array.isArray(filter.values)) continue;
      for (const value of filter.values) {
        let groupIdRaw = value.metaobject?.filter_group_id || value.metaobject?.group_id || value.metaobject?.groupId;
        const groupId = typeof groupIdRaw === 'string' ? groupIdRaw.split('.')[0] : groupIdRaw;
        const filterIdAttr = value.metaobject?.filter_id || value.metaobject?.id || value.metaobject?.filterId;
        if (groupId && filterIdAttr) {
          const key = `${groupId}.${filterIdAttr}`;
          value.url = filterUrlMap.get(key) || '';
        }
      }
    }
  }
  // Return metaobject filters, activeFilters (with removalUrl), and enrichedFiltersWithSelected for use in the client
  return { ...deferredData, ...criticalData, sortParam, selectedFilters: filtersArr, endCursor: args.endCursor, metaobjectFilters: filters, activeFilters, filters: enrichedFiltersWithSelected, ringCategoryUrls, activeFilterKeys };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request, sortKey, reverse, filters}: any) {

  const { collectionId } = arguments[0];
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 48,
  });
  const {country, language} = storefront.i18n;

  if (!collectionId) {
    throw redirect('/404');
  }

  const variables = {
    id: collectionId,
    ...paginationVariables,
    country,
    language,
    sortKey,
    reverse,
    filters,
  };

  const { collection } = await storefront.query(COLLECTION_QUERY, {
    variables,
  });

  if (!collection) {
    throw new Response(`Collection ${collectionId} not found`, {
      status: 404,
    });
  }

  // (If you need to localize, update this logic to use collectionId)

  let openCartCollectionId: number | undefined = undefined;
  const openCartCollectionIdMetafield = collection?.openCartCollectionIdMetafield;
  if (openCartCollectionIdMetafield?.value) {
    const parsed = Number.parseInt(openCartCollectionIdMetafield.value, 10);
    if (!Number.isNaN(parsed)) {
      openCartCollectionId = parsed;
    }
  }

  // let styleMetafield: string | undefined = undefined;
  // const styleMetafield_val = collection?.styleMetafield;
  // console.log("styleMetafield_val:", styleMetafield_val);
  // if (styleMetafield_val?.value) {
  //   const parsed = styleMetafield_val.value; // Assuming style is a string, not a number. Adjust parsing if needed.
  //     styleMetafield = parsed.toString();
  //     console.log("styleMetafield:", styleMetafield);
  // }

  async function fetchAllVariants(productId: string) {
    let variants = [];
    let hasNextPage = true;
    let endCursor = null;
    while (hasNextPage) {
      const result: any = await storefront.query(`#graphql
        query ProductVariants($id: ID!, $first: Int!, $after: String) {
          product(id: $id) {
            variants(first: $first, after: $after) {
              nodes {
                id
                title
                image {
                  id
                  url
                  altText
                }
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
              pageInfo {
                hasNextPage
                endCursor
              }
            }
          }
        }
      `, {
        variables: {
          id: productId,
          first: 250,
          after: endCursor,
        },
      });
      const v: any = result?.product?.variants;
      if (v?.nodes) variants.push(...v.nodes);
      hasNextPage = v?.pageInfo?.hasNextPage;
      endCursor = v?.pageInfo?.endCursor;
    }
    return variants;
  }

  // Fetch all variants for each product in the collection
  const products = collection.products?.nodes || [];
  for (const product of products) {
    if (!product?.id) continue;
    const allVariants = await fetchAllVariants(product.id);
    product.variants = { nodes: allVariants };
    // eslint-disable-next-line no-console
    // console.log(`Product: ${product.title} (${product.id}) has ${allVariants.length} variants.`);
  }
  collection.products.nodes = products;
  // --- END: Fetch all variants for each product ---

  // ...existing code for metaobject enrichment and filters...
  const shopifyFilters = collection.products?.filters || [];
  let allMetaobjectIds: string[] = [];
  for (const filter of shopifyFilters) {
    if (filter.type === 'LIST' && Array.isArray(filter.values)) {
      for (const value of filter.values) {
        if (value.input) {
          try {
            const inputObj = JSON.parse(value.input) as any;
            const val = inputObj?.productMetafield?.value;
            if (
              typeof val === 'string' &&
              val.startsWith('gid://shopify/Metaobject/') &&
              val.length > 30
            ) {
              allMetaobjectIds.push(val);
            }
          } catch (e) {
            // eslint-disable-next-line no-console
            console.error('Failed to parse filter value input:', value.input, e);
          }
        }
      }
    }
  }
  function chunkArray<T>(arr: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  }
  const metaobjectIdChunks = chunkArray(allMetaobjectIds, 250);
  let allMetaobjects = [];
  for (const chunk of metaobjectIdChunks) {
    if (chunk.length === 0) continue;
    const nodesResult = await storefront.query(`#graphql
      query Metaobjects($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Metaobject {
            id
            type
            fields {
              key
              value
            }
          }
        }
      }
    `, { variables: { ids: chunk } });
    if (nodesResult?.nodes) {
      allMetaobjects.push(...nodesResult.nodes.filter(Boolean));
    }
  }
  const metaobjectMap: { [id: string]: any } = {};
  for (const metaobject of allMetaobjects) {
    if (!metaobject?.id) continue;
    const fieldObj: { [key: string]: any } = {};
    for (const field of metaobject.fields || []) {
      fieldObj[field.key] = field.value;
    }
    metaobjectMap[metaobject.id] = {
      ...fieldObj,
      id: metaobject.id,
      type: metaobject.type,
    };
  }
  const enrichedFilters = shopifyFilters.map((filter: any) => {
    if (filter.type !== 'LIST' || !Array.isArray(filter.values)) return filter;
    let values = filter.values;
    // Only show filter values with count > 0
    values = values.filter((value: any) => typeof value.count === 'number' && value.count > 0);
    if (filter.label && typeof filter.label === 'string' && filter.label.toLowerCase() === 'metal') {
      values = values.filter((value: any) => {
        const label = value.label || '';
        let metaShort = '';
        let metaTitle = '';
        if (value.input) {
          try {
            const inputObj: any = JSON.parse(value.input);
            metaShort = inputObj?.short_name || '';
            metaTitle = inputObj?.title_name || '';
          } catch {}
        }
        // Prefer short_name, then title_name for 18K filtering
        const metaLabel = metaShort && metaShort.trim() !== '' ? metaShort : (metaTitle || '');
        return !label.includes('18K') && !metaLabel.includes('18K');
      });
    }
    return {
      ...filter,
      values: values.map((value: any) => {
        let metaobjectId: string | null = null;
        if (value.input) {
          try {
            const inputObj = JSON.parse(value.input) as any;
            if (inputObj?.productMetafield?.value) {
              metaobjectId = inputObj.productMetafield.value;
            }
          } catch {}
        }
        const meta = metaobjectId ? metaobjectMap[metaobjectId] : null;
        // Prefer short_name, then title_name, then value.label
        let labelOut = value.label;
        if (meta) {
          if (meta.short_name && meta.short_name.trim() !== '') {
            labelOut = meta.short_name;
          } else if (meta.title_name && meta.title_name.trim() !== '') {
            labelOut = meta.title_name;
          }
        }
        return {
          ...value,
          metaobject: meta,
          label: labelOut,
        };
      })
    };
  });

  let totalProductCount = 0;
  for (const filter of shopifyFilters) {
    if (filter.id === 'filter.v.availability' && Array.isArray(filter.values)) {
      for (const fv of filter.values) {
        if (
          fv.id === 'filter.v.availability.1' &&
          typeof fv.count === 'number'
        ) {
          totalProductCount += fv.count;
        }
      }
      break;
    }
  }

  // Parse banners metafield (custom.banners)
  let banners = {};
  const bannersMetafield = collection?.bannersMetafield;
  if (bannersMetafield?.value) {
    try {
      // Only parse if value is a non-empty string
      if (typeof bannersMetafield.value === 'string' && bannersMetafield.value.trim() !== '') {
        const bannersObj = JSON.parse(bannersMetafield.value);
        if (bannersObj && typeof bannersObj === 'object') {
          banners = bannersObj;
        }
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to parse bannersMetafield:', err, bannersMetafield.value);
      banners = {};
    }
  }
  return {
    collection,
    openCartCollectionId,
    filters: enrichedFilters,
    totalProductCount,
    banners,
  };
}

function loadDeferredData({context}: any) {
  return {};
}


import React, { useState } from 'react';

export default function Collection() {
    // ...existing code...
  const { collection, filters, totalProductCount, banners, sortParam: initialSortParam } = useLoaderData<typeof loader>();
  // Remove SPA navigation, use full reload for SEO

  // Use loader data for products, filters, pagination, and selectedFilters
  const loaderData = useLoaderData<typeof loader>();
  // Get the ring categories and URLs for this collection, if any
  const ringCategories = loaderData.openCartCollectionId ? ringCategoryData[loaderData.openCartCollectionId] : undefined;
  const ringCategoryUrls = loaderData.ringCategoryUrls || [];
  // Always use metaobject-based activeFilters for SSR/reload selected state
  const selectedFilters = (loaderData.activeFilters || []).map(f => ({ id: f.id, value: f.value }));
  const activeFilters = loaderData.activeFilters || [];
  const initialProducts = loaderData.collection.products?.nodes || [];
  const initialEndCursor = loaderData.endCursor || loaderData.collection.products?.pageInfo?.endCursor || null;
  const hasNextPageInitial = loaderData.collection.products?.pageInfo?.hasNextPage || false;
  // Client-side state for products and pagination
  const [products, setProducts] = React.useState(initialProducts);
  const [endCursor, setEndCursor] = React.useState(initialEndCursor);
  const [hasNextPage, setHasNextPage] = React.useState(hasNextPageInitial);
  const [loadingMore, setLoadingMore] = React.useState(false);

  // Reset products if filters or sort change (URL changes)
  React.useEffect(() => {
    setProducts(initialProducts);
    setEndCursor(initialEndCursor);
    setHasNextPage(hasNextPageInitial);
  }, [initialProducts, initialEndCursor, hasNextPageInitial]);

  // Handler for loading more products (client-side fetch)
  const onLoadMore = async () => {
    if (!hasNextPage || loadingMore) return;
    setLoadingMore(true);
    try {
      // Use dummy handle and pass collection_id as query param
      const url = new URL(globalThis.location.origin + `/api/collections/collection`);
      url.searchParams.set('collection_id', collection.id);
      selectedFilters.forEach(f => url.searchParams.append(`filter_${f.id}`, f.value));
      if (sortParam) url.searchParams.set('sort', sortParam);
      if (endCursor) url.searchParams.set('endCursor', endCursor);
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Failed to load more products');
      const data = await res.json();
      const newProducts = data.products?.nodes || [];
      setProducts(prev => prev.concat(newProducts));
      setEndCursor(data.products?.pageInfo?.endCursor || null);
      setHasNextPage(data.products?.pageInfo?.hasNextPage || false);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Load more error:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // ...existing code...

  // Handler for filter change: update URL with filter_param
  const onFilterChange = (filterId: string, value: string) => {
    // Find all selected filters including the new one
    const updatedFilters = selectedFilters.filter(f => f.id !== filterId).concat([{ id: filterId, value }]);
    let filterParams = [];
    updatedFilters.forEach(f => {
      // Try to find the filter value element by metaobject id or label
      let el = document.querySelector(`[data-metaobject-id='${f.value}']`);
        el ??= document.querySelector(`[data-label='${f.value}']`);
      if (el) {
        const groupId = el.dataset.filterGroupId;
        const filterIdAttr = el.dataset.filterId;
        if (groupId && filterIdAttr) {
          filterParams.push(`${groupId}.${filterIdAttr}`);
        }
      }
    });
    // Build filter_param value
    const filterParamValue = filterParams.join('_');
    const url = new URL(globalThis.location.href);
    // Remove all filter_ params
    Array.from(url.searchParams.keys()).forEach(key => {
      if (key.startsWith('filter_')) url.searchParams.delete(key);
    });
    // Set filter_param
    if (filterParamValue) {
      url.searchParams.set('filter_param', filterParamValue);
    } else {
      url.searchParams.delete('filter_param');
    }
    // Preserve sort param
    if (sortParam) url.searchParams.set('sort', sortParam);
    globalThis.location.assign(url.pathname + url.search);
  };

  // Sort param from loader
  // Map backend sort values to dropdown values
  let sortParam = initialSortParam || 'MANUAL';
  // Read orderParam from URL for mapping
  let orderParam = '';
  if (typeof globalThis.window !== 'undefined') {
    const url = new URL(globalThis.location.href);
    orderParam = url.searchParams.get('order') || '';
  }
  // If sortParam is a backend value, map to dropdown value
  if (sortParam === 'p.sold') {
    sortParam = 'BEST_SELLING';
  } else if (sortParam === 'p.price' && orderParam === 'ASC') {
    sortParam = 'PRICE_ASC';
  } else if (sortParam === 'p.price' && orderParam === 'DESC') {
    sortParam = 'PRICE_DESC';
  } else if (sortParam === 'p.product_id') {
    sortParam = 'CREATED_DESC';
  } else if (sortParam === 'p.sort_order') {
    sortParam = 'MANUAL';
  }
  // Handler for sort change: only update URL
  const handleSortChange = (newSort: string) => {
    const url = new URL(globalThis.location.href);
    let srt_val = newSort;
    let odr_val = '';
    if (newSort === "BEST_SELLING") {
      srt_val = "p.sold";
      odr_val = "DESC";
    } else if (newSort === "PRICE_ASC") {
      srt_val = "p.price";
      odr_val = "ASC";
    } else if (newSort === "PRICE_DESC") {
      srt_val = "p.price";
      odr_val = "DESC";
    } else if (newSort === "CREATED_DESC") {
      srt_val = "p.product_id";
      odr_val = "DESC";
    } else if (newSort === "MANUAL") {
      srt_val = "p.sort_order";
      odr_val = "ASC";
    }
    url.searchParams.set('sort', srt_val);
    if (odr_val) {
      url.searchParams.set('order', odr_val);
    } else {
      url.searchParams.delete('order');
    }
    globalThis.location.assign(url.pathname + url.search);
  };
  // Remove all fetchFilteredProducts and related effects

  // (Old onLoadMore removed; only client-side async version remains)

  // List active filters above top filters (use activeFilters from loader)
  const renderActiveFilters = () => {
    if (!activeFilters.length) return null;
    // Handler for clearing all filters and reloading products
    const handleClearAll = () => {
      const url = new URL(globalThis.location.href);
      // Remove all filter_ and sort params
      Array.from(url.searchParams.keys()).forEach(key => {
        if (key.startsWith('filter_') || key === 'sort' || key === 'filter_param') url.searchParams.delete(key);
      });
      globalThis.location.assign(url.pathname);
    };
    return (
      <div className="flex flex-wrap gap-2 mb-4 px-4">
        {activeFilters.map(f => (
          <a
            key={f.value}
            href={f.removalUrl || '#'}
            className="bg-[#ef9000] text-white px-3 py-1 rounded-full text-sm flex items-center hover:bg-[#d87c00] transition-colors"
            data-group-id={f.metaobject?.filter_group_id || f.metaobject?.group_id || f.metaobject?.groupId || ''}
            data-filter-id={f.metaobject?.filter_id || f.metaobject?.id || f.metaobject?.filterId || ''}
            aria-label={`Remove filter: ${f.label}`}
            style={{ textDecoration: 'none' }}
          >
            {f.label}
            <span className="ml-2 text-xs text-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M6 6L14 14M14 6L6 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </span>
          </a>
        ))}
        <button
          className="ml-2 text-xs underline text-gray-600"
          onClick={handleClearAll}
        >Clear All</button>
      </div>
    );
  };

  // State for filters and total count (so they can be updated dynamically)
  const [dynamicFilters, setFilters] = useState(filters);
  const [totalProductCountState] = useState(totalProductCount);

  // Always update dynamicFilters when filters prop changes
  React.useEffect(() => {
    setFilters(filters);
  }, [filters]);

  return (
    <section className="bg-[#fcfcfc]">
      <Breadcrumb items={breadcrumbs} />
      <Hero
        title={collection.title}
        length={180}
        description={collection.description}
      />
      <AbeliniFeatures />
      {ringCategories && ringCategories.length > 0 && (
        <RingCategory categories={ringCategories} urls={ringCategoryUrls} activeFilterIds={loaderData.activeFilterKeys || []} />
      )}
      {/* Only keep the FilterBar, which includes sort and filter controls */}
      <ProductsAreaCollection
        products={products}
        filters={dynamicFilters}
        selectedFilters={selectedFilters}
        sortParam={sortParam}
        onFilterChange={onFilterChange}
        onSortChange={handleSortChange}
        totalCount={totalProductCountState}
        onLoadMore={hasNextPage ? onLoadMore : undefined}
        endCursor={endCursor}
        banners={banners}
        renderActiveFilters={renderActiveFilters}
        loadingMore={loadingMore}
      />
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </section>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
    options {
      id
      name
      values
    }
    # Add required metafields for dynamic image logic
    metafield_image: metafield(namespace: "custom", key: "image") {
      value
    }
    metafield_category_image_counter: metafield(namespace: "custom", key: "category_image_counter") {
      value
    }
    keywordMetafield: metafield(namespace: "custom", key: "keyword") {
      value
    }
    variants(first: 250) {
      nodes {
        id
        title
        image {
          id
          url
          altText
        }
        price {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
      }
    }
  }
` as const;

const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $id: ID!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    collection(id: $id) {
      id
      handle
      title
      description
      openCartCollectionIdMetafield: metafield(namespace: "custom", key: "open_cart_collection_id") {
        value
      }
      bannersMetafield: metafield(namespace: "custom", key: "banners") {
        value
      }
      styleMetafield: metafield(namespace: "custom", key: "style") {
        value
      }
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: $sortKey,
        reverse: $reverse,
        filters: $filters
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
        filters {
          id
          label
          type
          values {
            id
            label
            count
            input
          }
        }
      }
    }
  }
` as const;
