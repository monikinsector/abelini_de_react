import { Link, useLocation } from "react-router";

export type TabOption = {
  id: string;
  label: string;
  value: string; // The actual option value
  icon?: string;
};

export const TabOptions: React.FC<{
  options: TabOption[];
  optionName: string; // e.g., "Stone type" or "Shape"
  columns?: number;
  className?: string;
  labelClassName?: string;
}> = ({
  options,
  optionName,
  columns = 4,
  className = '',
  labelClassName = '',
}) => {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const currentValue = searchParams.get(optionName) || '';

    return (
      <div
        className={`flex gap-1 overflow-x-auto md:flex-wrap md:overflow-visible ${className} p-[1px] no-scrollbar`}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {options.map((option) => {
          const isActive = option.value === currentValue || (options[0].value === option.value && !currentValue);

          // Create new search params with the selected option
          const newSearchParams = new URLSearchParams(location.search);
          newSearchParams.set(optionName, option.value);

          return (
            <Link
              key={option.id}
              to={`${location.pathname}?${newSearchParams.toString()}`}
              preventScrollReset
              replace
              className={`flex-shrink-0 max-w-[100px] flex flex-col items-center px-[15px] py-[8px] rounded-[12px] border text-[#111] text-[12px] leading-[14px] transition-all ${isActive
                  ? 'ring-1 ring-[#ef9000] border-[#ef9000] bg-[#f8f4ef] cursor-pointer'
                  : 'border bg-white border-[#b7b7b7] hover:bg-[#f8f4ef] cursor-pointer hover:ring-[#ef9000]'
                }`}
            >
              {option.icon && (
                <img
                  src={option.icon}
                  alt={option.label}
                  className="w-8 h-8 mb-1"
                />
              )}
              <div className={`text-center ${labelClassName}`}>
                {option.label}
              </div>
            </Link>
          );
        })}
      </div>
    );
  };
