  // Helper to get image properties
  const getImageProps = (label: string, code: string) => {
    let imgWidth = 40, imgHeight = 40, imageName = '', showImage = true, imageBorderRadius = undefined;
    if (label === "style") {
      imgWidth = 60;
      imgHeight = 60;
      imageName = `${code}-icon_200x200.avif`;
      imageBorderRadius = "50%";
    } else if (["metal", "stonetype", "stone type"].includes(label)) {
      imageName = ["shape", "setting type"].includes(label)
        ? `${code}.svg`
        : `${code}_100x50.png`;
    } else if (["shape", "setting type"].includes(label)) {
      imgWidth = 30;
      imgHeight = 30;
      imageName = `${code}.svg`;
    } else if (label === "by recipient") {
      showImage = false;
    } else {
      imageName = `${code}_100x50.png`;
    }
    return { imgWidth, imgHeight, imageName, showImage, imageBorderRadius };
  };

  // Helper to get border properties
  const getBorderProps = (label: string) => {
    let borderClass = "border-1 border-gray-200 ";
    let borderRadius = "rounded-full";
    if (label === "style") {
      borderRadius = "rounded-full";
    }
    if (["style", "metal", "stonetype", "stone type"].includes(label)) {
      borderClass = "";
    } else if (["shape", "setting type", "by recipient"].includes(label)) {
      borderRadius = "rounded-[12px]";
    }
    return { borderClass, borderRadius };
  };
import { Image } from "@shopify/hydrogen";
import { cn } from "~/lib/utils";

interface FilterCategory {
  key: string;
  title: string;
  options: any[];
  variant: "icon" | "color" | "shape" | "text";
}

interface MobileFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selections: Record<string, string[]>;
  onOptionToggle: (category: string, value: string) => void;
  onApply: () => void;
  dynamicFilters: any[];
  openCartCollectionId?: string | number;
}

const MobileFilterModal = ({
  isOpen,
  onClose,
  selections,
  onOptionToggle,
  onApply,
  dynamicFilters,
  openCartCollectionId,
}: MobileFilterModalProps) => {
  const totalSelections = Object.values(selections).flat().length;

  const categories = dynamicFilters;

  const renderOption = (filter: any, option: any) => {
    // Determine if this option is selected from selections
    const filterId = filter.id || filter.label;
    const optionValue = option.metaobject?.id || option.label;
    const isSelected = selections[filterId]?.includes(optionValue);
    const code = option.metaobject?.code?.toLowerCase?.() || option.label.toLowerCase();
    if (option.metaobject?.code?.trim() === "") return null;
    const label = filter.label ? filter.label.toLowerCase() : "";
    const { imgWidth, imgHeight, imageName, showImage, imageBorderRadius } = getImageProps(label, code);
    const { borderClass, borderRadius } = getBorderProps(label);
    // Add required attributes for filter_param logic
    const groupId = option.metaobject?.filter_group_id || option.metaobject?.group_id || option.metaobject?.groupId;
    const filterIdAttr = option.metaobject?.filter_id || option.metaobject?.id || option.metaobject?.filterId;
    return (
      <div
        key={option.id || option.label}
        className="flex flex-col items-center mfv_wrpr"
        style={label === "style" ? { width: 65, minWidth: 65 } : {}}
        data-metaobject-id={option.metaobject?.id || ''}
        data-label={option.label}
        data-filter_group_id={groupId || ''}
        data-filter_id={filterIdAttr || ''}
        role="button"
        tabIndex={0}
        onClick={() => onOptionToggle(filterId, optionValue)}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            onOptionToggle(filterId, optionValue);
          }
        }}
      >
        <div className={`h-14 w-14 flex justify-center items-center ${borderRadius} ${isSelected ? 'border-[#ef9000] selected_mfv border-2' : borderClass}`} style={label === "style" ? { width: 58, minWidth: 58, maxWidth: 58, height: 60, minHeight: 60, maxHeight: 60 } : {}}>
          {showImage ? (
            <Image
              src={label === "style"
                ? `https://cdn.shopify.com/s/files/1/0963/0410/3712/files/${imageName}`
                : `https://cdn.shopify.com/s/files/1/0933/1789/0388/files/${imageName}`}
              alt={option.label}
              width={imgWidth}
              height={imgHeight}
              style={{ width: imgWidth, height: imgHeight, display: "block", padding: 0, borderRadius: imageBorderRadius, objectFit: label === "style" ? "cover" : undefined }}
            />
          ) : (
            <span className="text-center text-[12px] text-[#111111] w-full">{option.label}</span>
          )}
        </div>
        {showImage && <p className="text-center text-[12px] text-[#111111]">{option.label}</p>}
      </div>
    );
  };

  return (
    <>
      {/* Backdrop */}
      <button
        className={cn(
          "fixed inset-0 bg-black/50 z-100 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-110 bg-white rounded-t-3xl transition-transform duration-300 ease-out flex flex-col",
          "max-h-[85vh]",
          isOpen ? "translate-y-0" : "translate-y-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 sticky top-0 bg-white rounded-t-3xl">
          <button
            className="text-sm font-thin underline"
          >
            Clear ({totalSelections})
          </button>
          <h2 className="text-base font-regular text-filter-dropdown-foreground tracking-wider">
            FILTER
          </h2>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded-full bg-black text-white"
          >
            X
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-24">
          {categories.map((filter, index) => (
            <div key={filter.label} className="border-b border-filter-border">
              <h3 className="px-5 pt-5 pb-3 text-[12px] font-regular text-[#111111] tracking-wider uppercase">
                {filter.label}
              </h3>
              <div className="px-5 pb-5 overflow-x-auto scrollbar-hide">
                <div className="flex gap-2">
                  {filter.values
                    .filter((option: any) => {
                      if (filter.label?.toLowerCase() === "metal") {
                        const name = option.metaobject.name?.toLowerCase() || "";
                        return (
                          name.includes("9k") ||
                          name.includes("silver") ||
                          name.includes("platinum")
                        );
                      }
                      return option.metaobject?.code?.trim() !== "";
                    })
                    .map((option: any) => renderOption(filter, option))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Fixed Apply Button */}
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-white border-t border-filter-border">
          <button
            onClick={async () => {
              // Find all selected filter values in the modal
              const selectedEls = document.querySelectorAll('.selected_mfv');
              const filterParams = [];
              selectedEls.forEach(el => {
                const wrapper = el.closest(".mfv_wrpr");
                if (wrapper) {
                  let groupId = wrapper.dataset.filterGroupId;
                  if(groupId) {
                    groupId = groupId.split(".")[0];
                  }
                  const filterId = wrapper.dataset.filterId;
                  if (groupId && filterId) {
                    filterParams.push(`${groupId}.${filterId}`);
                  }
                }
              });
              // Build request body for API
              const requestBody = {
                handle: 'gb',
                filter_id: filterParams.join(','),
                path: openCartCollectionId
              };
              console.log(requestBody);
              try {
                const res = await fetch('https://design.abelini.com.au/swagger/api/write_url.php', {
                  method: 'POST',
                  headers: {
                    'accept': '*/*',
                    'accept-language': 'en-US,en;q=0.9',
                    'authorization': 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3NTY4MDc4MTQsImlzcyI6Imh0dHBzOi8vd3d3LmFiZWxhbmUuY29tLyJ9.AbXweQhw3NbgAdJvedtubx8PM8ABEgybZfaZ6k_qZLA',
                    'cache-control': 'no-cache',
                    'content-type': 'application/json',
                    'pragma': 'no-cache',
                  },
                  body: JSON.stringify(requestBody),
                });
                const json = await res.json();
                const redirectUrl = json.redirect || json.url;
                if (redirectUrl) {
                  window.location.assign(redirectUrl);
                }
              } catch (err) {
                window.location.reload();
              }
              onClose();
            }}
            className="w-full py-4 bg-black text-white font-semibold rounded-full text-base"
          >
            Apply
          </button>
        </div>
      </div>
    </>
  );
};

export default MobileFilterModal;
