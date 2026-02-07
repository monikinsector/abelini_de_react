import React, { memo, useState } from 'react';
// For rendering HTML safely

import FilterBar from '~/components/Category/Filters/FilterBar';
import ProductCardCollection from './ProductCardCollection';
import { cn } from '~/lib/utils';


interface ProductsAreaCollectionProps {
  products: any[];
  filters: any[];
  selectedFilters: any[];
  sortParam?: string;
  onFilterChange: (filterId: string, value: string) => void;
  onSortChange?: (sort: string) => void;
  totalCount: number;
  onLoadMore?: () => void;
  endCursor?: string;
  banners?: Record<string, any>;
  renderActiveFilters?: () => React.ReactNode;
  loadingMore?: boolean;
}

const ProductsAreaCollection = ({
  products,
  filters: filtersProp,
  selectedFilters,
  sortParam,
  onFilterChange,
  onSortChange,
  onLoadMore,
  endCursor: endCursorProp,
  totalCount,
  banners,
  renderActiveFilters,
  loadingMore = false,
}: ProductsAreaCollectionProps) => {
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const currentCount = products.length;

  const renderBanner = (banner: any, key: string) => {
    if (!banner?.html_code) return null;
    return (
      <div key={`banner-${key}`} className="collection-banner" dangerouslySetInnerHTML={{ __html: banner.html_code }} />
    );
  };

  const handleSortChange = (sort: string) => {
    if (typeof sort === 'string') {
      if (onSortChange) onSortChange(sort);
    }
  };

  // Ref for the product grid wrapper
  const gridRef = React.useRef<HTMLDivElement>(null);

  // Infinite scroll effect with loading guard
  const loadingRef = React.useRef(false);
  React.useEffect(() => {
    loadingRef.current = loadingMore;
  }, [loadingMore]);

  React.useEffect(() => {
    if (!onLoadMore) return;
    const handleScroll = () => {
      const grid = gridRef.current;
      if (!grid) return;
      const rect = grid.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      // If user has scrolled past half of the grid
      if (rect.top < windowHeight && (windowHeight - rect.top) > rect.height / 2) {
        if (!loadingRef.current) {
          loadingRef.current = true;
          onLoadMore();
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, products.length]);

  // Enrich selectedFilters with metaobject if missing
  const enrichedSelectedFilters = Array.isArray(selectedFilters)
    ? selectedFilters.map(f => {
        if (f.metaobject) return f;
        // Try to find metaobject from filtersProp
        let metaobject = undefined;
        if (Array.isArray(filtersProp)) {
          for (const filter of filtersProp) {
            if (Array.isArray(filter.values)) {
              const found = filter.values.find(v => v.metaobject && v.metaobject.id === f.value);
              if (found && found.metaobject) {
                metaobject = found.metaobject;
                break;
              }
            }
          }
        }
        return { ...f, metaobject };
      })
    : [];

  // Build active filter codes for stone_type, metal, shape
  const activeFilterCodes = { stone_type: undefined, metal: undefined, shape: undefined };
  // console.log("selectedFilters:", enrichedSelectedFilters);
  if (Array.isArray(enrichedSelectedFilters)) {
    enrichedSelectedFilters.forEach(f => {
      if (f.metaobject?.type && f.metaobject?.code) {
        if (f.metaobject.type === 'stone_type') activeFilterCodes.stone_type = f.metaobject.code;
        if (f.metaobject.type === 'metal') activeFilterCodes.metal = f.metaobject.code;
        if (f.metaobject.type === 'shape') activeFilterCodes.shape = f.metaobject.code;
      }
    });
  }

  return (
    <>
      {viewMode == "grid" && (
        <div className="hidden md:block">
          <FilterBar
            viewMode={viewMode}
            setViewMode={setViewMode}
            isMobile={false}
            filters={filtersProp}
            selectedFilters={selectedFilters}
            onFilterChange={onFilterChange}
            sortParam={sortParam}
            onSortChange={handleSortChange}
            totalCount={totalCount}
          />
          {renderActiveFilters?.()}
        </div>
      )}

      <div className="grid grid-cols-3 md:grid-cols-4 gap-4 bg-white border-t border-t-gray-300 py-6 px-4" ref={gridRef}>
        <div className="col-span-3 block md:hidden">
          <FilterBar
            viewMode={"list"}
            setViewMode={() => {}}
            isMobile={true}
            filters={filtersProp}
            selectedFilters={selectedFilters}
            onFilterChange={onFilterChange}
            sortParam={sortParam}
            onSortChange={handleSortChange}
            totalCount={totalCount}
          />
        </div>
        {viewMode == "list" && (
          <div className="hidden md:block">
            <FilterBar
              viewMode={viewMode}
              setViewMode={setViewMode}
              isMobile={false}
              filters={filtersProp}
              selectedFilters={selectedFilters}
              onFilterChange={onFilterChange}
              sortParam={sortParam}
              onSortChange={handleSortChange}
            />
          </div>
        )}
        <div className={cn("gap-3 grid grid-cols-2", viewMode === "grid" ? "col-span-4 md:grid-cols-4" : "col-span-3 md:grid-cols-3 overflow-scroll")}> 
          {/* Interleave products and banners in correct order */}
          {(() => {
            const bannerPositions = banners ? Object.keys(banners).map(Number).sort((a, b) => a - b) : [];
            let maxGridSlot = products.length;
            let bannersToShow = bannerPositions.filter(pos => pos <= maxGridSlot);
            for (const _ of bannersToShow) {
              maxGridSlot++;
              bannersToShow = bannerPositions.filter(pos => pos <= maxGridSlot);
            }
            const combined: Array<{ type: 'product' | 'banner'; data: any; key: string }> = [];
            let productIdx = 0;
            let nextBannerIdx = 0;
            let slot = 1;
            while (productIdx < products.length || nextBannerIdx < bannersToShow.length) {
              if (nextBannerIdx < bannersToShow.length && bannersToShow[nextBannerIdx] === slot) {
                combined.push({ type: 'banner', data: (banners ? banners[bannersToShow[nextBannerIdx]] : undefined), key: `banner-${bannersToShow[nextBannerIdx]}` });
                nextBannerIdx++;
              } else if (productIdx < products.length) {
                combined.push({ type: 'product', data: products[productIdx], key: `product-${products[productIdx].id}` });
                productIdx++;
              }
              slot++;
            }
            return combined.map((item) => {
              if (item.type === 'banner') {
                return renderBanner(item.data, item.key);
              } else {
                // console.log("activeFilterCodes:", activeFilterCodes);
                return <ProductCardCollection key={item.key} product={item.data} activeFilterCodes={activeFilterCodes} />;
              }
            });
          })()}
        </div>
      </div>
      {/* Product count and load more button */}
      <div className="flex flex-col items-center justify-center py-8 relative">
        <div className="text-gray-600 text-sm mb-2">
          {`You've viewed ${currentCount}${totalCount ? ' of ' + totalCount : ''} Products`}
        </div>
        {onLoadMore && (
          <button
            className="bg-[#ef9000] text-white font-bold py-3 px-8 rounded-full text-lg shadow hover:bg-[#d87c00] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={onLoadMore}
            data-cursor={endCursorProp || ""}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading...' : 'LOAD MORE PRODUCTS...'}
          </button>
        )}
      </div>
      <style>{`
        .loader {
          border-top-color: #ef9000;
          animation: spinner 1s linear infinite;
        }
        @keyframes spinner {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default memo(ProductsAreaCollection);
