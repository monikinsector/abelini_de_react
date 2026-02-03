import { Link, useLocation } from "react-router";

export type MetalOption = {
  label: string;
  value: string; // The actual option value (e.g., "9K White Gold")
  gradientColor?: string;
};

const Badge: React.FC<{
  children: React.ReactNode;
  active?: boolean;
  gradientColor?: string;
}> = ({
  children,
  active,
  gradientColor = 'linear-gradient(to bottom, #f4f4f4 0, #ccc 99%, #ccc 100%)',
}) => (
    <div
      className={`
      h-[35px] w-[35px]
      text-[12px]
      flex items-center justify-center
      rounded-full
      text-sm font-normal cursor-pointer
      transition-all
      ${active
          ? ' border-4 border-[#ef900080]'
          : 'text-black hover:bg-[#dcdcdc]'
        }
    `}
      style={{
        background: gradientColor,
      }}
    >
      {children}
    </div>
  );

export const MetalOptions: React.FC<{
  metals?: MetalOption[];
  label?: string;
  onSelect?: (value: string) => void;
}> = ({
  metals = [],
  label = '',
  onSelect,
}) => {
    return (
      <div>
        <div className="text-sm text-black mb-2 leading-4">
          Metal: <span className="">{label}</span>
        </div>

        <div className="flex items-center gap-[10px] pt-[5px]">
          {metals.map((m, i) => {
            const isActive = m.value === label;

            return (
              <button
                key={`${m.label}-${i}`}
                type="button"
                onClick={() => onSelect?.(m.value)}
                className="cursor-pointer bg-transparent border-none p-0 focus:outline-none"
              >
                <Badge active={isActive} gradientColor={m.gradientColor}>
                  {m.label}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

