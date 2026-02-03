import { useState } from 'react';
import { TabOptions } from './TabOptions';
import RangeSlider from '../Common/RangeSlider';
import InfoText from '../Common/InfoText';
import DiamondSearch from './DiamondSearch';

export const CustomizationPanel: React.FC<{
  initialTab?: 'custom' | 'specific';
  selectedOptions?: Record<string, string>;
  onOptionChange?: (name: string, value: string) => void;
  stoneTypeOptions?: { id: string; label: string; icon: string; value: string }[];
  shapeOptions?: { id: string; label: string; icon: string; value: string }[];
}> = ({ initialTab = 'custom', selectedOptions, onOptionChange, stoneTypeOptions, shapeOptions }) => {

  const [tab, setTab] = useState<'custom' | 'specific'>(initialTab);

  return (
    <div className="mt-4 rounded-md overflow-hidden ">
      <div className="flex">
        <button
          onClick={() => setTab('custom')}
          className={`flex-1 py-1.5 px-3 cursor-pointer rounded-tl-[14px] ${tab === 'custom' ? 'bg-[#ef90001a] border-b-4 border-b-[#ef9000]' : 'bg-[#f4f4f4] border-b-2 border-b-[#cfcfcf]'}`}
        >
          Diamond Customisation
        </button>
        <button
          onClick={() => setTab('specific')}
          className={`flex-1 py-3 cursor-pointer rounded-tr-[14px] ${tab === 'specific' ? 'bg-[#ef90001a] border-b-4 border-b-[#ef9000]' : 'bg-[#f4f4f4] border-b-2 border-b-[#cfcfcf]'}`}
        >
          Choose Specific Diamond
        </button>
      </div>

      <div className="p-4 bg-[#f4f4f4] flex flex-col gap-8 rounded-b-xl">
        {/* Stone type */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Stone Type</span>
              <InfoText text="How to Choose?" href="/ring-size-guide" />
            </div>
          </div>
          {stoneTypeOptions && (
            <TabOptions
              className="mt-3"
              columns={4}
              options={stoneTypeOptions}
              optionName="Stone type"
              selected={selectedOptions?.['Stone type']}
              onSelect={(val) => onOptionChange?.('Stone type', val)}
            />

          )}
        </div>

        {/* Shape */}
        <div className="">
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Shape</span>
            </div>
          </div>
          {shapeOptions && (
            <TabOptions
              className="mt-3"
              columns={5}
              options={shapeOptions}
              optionName="Shape"
              selected={selectedOptions?.['Shape']}
              onSelect={(val) => onOptionChange?.('Shape', val)}
            />

          )}
        </div>

        {/* Carat slider (visual) */}
        <div className="">
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Carat</span>
              {tab === 'custom' ? (
                <InfoText text="How to Choose?" href="/ring-size-guide" />
              ) : null}
            </div>
          </div>
          {tab === 'custom' ? (
            <RangeSlider key="single" value={0.2} onChange={(v) => console.log(v)} />
          ) : (
            <RangeSlider
              key="double"
              variant="double"
              rangeValue={[0.2, 10]}
              onRangeChange={(v) => console.log(v)}
            />
          )}
        </div>

        {/* Clarity / Colour / Cut etc. (use TabOptions) */}
        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Clarity</span>
              <InfoText text="How to Choose?" href="/ring-size-guide" />
            </div>
          </div>
          <TabOptions
            className="mt-2"
            labelClassName="text-sm!"
            columns={4}
            options={[
              { id: 'if', label: 'IF', value: 'IF' },
              { id: 'vvs1', label: 'VVS1', value: 'VVS1' },
              { id: 'vvs2', label: 'VVS2', value: 'VVS2' },
              { id: 'vs1', label: 'VS1', value: 'VS1' },
              { id: 'vs2', label: 'VS2', value: 'VS2' },
              { id: 'si1', label: 'SI1', value: 'SI1' },
              { id: 'si2', label: 'SI2', value: 'SI2' },
              { id: 'i1', label: 'I1', value: 'I1' },
            ]}
            optionName="Clarity"
            selected={selectedOptions?.['Clarity']}
            onSelect={(val) => onOptionChange?.('Clarity', val)}
          />

        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Colour</span>
              <InfoText text="How to Choose?" href="/ring-size-guide" />
            </div>
          </div>
          <TabOptions
            className="mt-2"
            labelClassName="text-sm!"
            columns={6}
            options={[
              { id: 'D', label: 'D', value: 'D' },
              { id: 'E', label: 'E', value: 'E' },
              { id: 'F', label: 'F', value: 'F' },
              { id: 'G', label: 'G', value: 'G' },
              { id: 'H', label: 'H', value: 'H' },
              { id: 'I', label: 'I', value: 'I' },
            ]}
            optionName="Colour"
            selected={selectedOptions?.['Colour']}
            onSelect={(val) => onOptionChange?.('Colour', val)}
          />

        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Cut</span>
              <InfoText text="How to Choose?" href="/ring-size-guide" />
            </div>
          </div>
          <TabOptions
            className="mt-2"
            labelClassName="text-sm!"
            columns={3}
            options={[
              { id: 'excellent', label: 'Excellent', value: 'Excellent' },
              { id: 'verygood', label: 'Very Good', value: 'Very Good' },
              { id: 'good', label: 'Good', value: 'Good' },
            ]}
            optionName="Cut"
            selected={selectedOptions?.['Cut']}
            onSelect={(val) => onOptionChange?.('Cut', val)}
          />

        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Certificate</span>
              <InfoText text="How to Choose?" href="/ring-size-guide" />
            </div>
          </div>
          <TabOptions
            className="mt-2"
            labelClassName="text-sm!"
            options={[{ id: 'abelini', label: 'ABELINI', value: 'ABELINI' }]}
            optionName="Certificate"
            selected={selectedOptions?.['Certificate']}
            onSelect={(val) => onOptionChange?.('Certificate', val)}
          />

        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm leading-4 flex gap-2 items-center">
              <span>Engraving</span>
            </div>
          </div>
          <TabOptions
            className="mt-2"
            labelClassName="text-sm!"
            options={[{ id: 'addengraving', label: 'Add Engraving', value: 'Add Engraving' }]}
            optionName="Engraving"
            selected={selectedOptions?.['Engraving']}
            onSelect={(val) => onOptionChange?.('Engraving', val)}
          />

        </div>



      </div>

      {tab == "specific" &&

        <DiamondSearch />
      }
    </div>
  );
};
