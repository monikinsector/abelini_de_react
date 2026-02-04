import {useState, useEffect} from 'react';
import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';
import useEmblaCarousel from 'embla-carousel-react';
import { engagementRings, labGrownDiamonds, type EngagementRings, type LabGrownDiamonds, abeliniOccasionText } from './Data/homepage.data';
import { commonText } from './Data/common.data';

export function ImageWithProductSlider({rings}: Readonly<{rings: EngagementRings[] | LabGrownDiamonds[]}>) {
  const [emblaRef, emblaApi] = useEmblaCarousel({loop: false});
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  useEffect(() => {
    if (!emblaApi) return;

    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());

    emblaApi.on('select', () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });

    emblaApi.on('reInit', () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });
  }, [emblaApi]);

  return (
    <div
      className="w-full relative overflow-hidden flex justify-center"
      ref={emblaRef}
    >
      <div className="flex lg:w-[calc(100%-120px)] w-full mx-auto">
        {rings.map((ring, index) => (
          <div className="flex-none lg:w-1/4 w-1/2 min-w-0 relative px-2" key={ring.id}>
            <Image
              src={ring.img}
              alt={ring.name}
              width={320}
              height={300}
              className="w-full h-auto object-cover"
            />
            <p className="text-p-14 font-light tracking-wider mb-2 text-center">
              {ring.name}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        disabled={selectedIndex === 0}
        aria-label={commonText.textPrevious}
        className="absolute left-[0] top-1/2 -translate-y-1/2 z-10 bg-transparent lg:bg-[#111111] rounded-full lg:rounded-none w-fit disabled:opacity-50 disabled:cursor-not-allowed p-3"
      >
        <Image
          src="/assets/images/icons/arrow-left-white.svg"
          alt={commonText.textPrevious}
          className="lg:block hidden"
          width={24}
          height={24}
        />
        <Image
          src="/assets/images/icons/arrow-left-black.svg"
          alt={commonText.textPrevious}
          className="lg:hidden block"
          width={24}
          height={24}
        />
      </button>

      <button
        onClick={scrollNext}
        disabled={selectedIndex === scrollSnaps.length - 1}
        aria-label={commonText.textNext}
        className="absolute right-[0] top-1/2 -translate-y-1/2 z-10 bg-transparent lg:bg-[#111111] rounded-full lg:rounded-none w-fit disabled:opacity-50 disabled:cursor-not-allowed p-3"
      >
        <Image
          src="/assets/images/icons/arrow-right-white.svg"
          alt={commonText.textNext}
          className="lg:block hidden"
          width={24}
          height={24}
        />
        <Image
          src="/assets/images/icons/arrow-right-black.svg"
          alt={commonText.textNext}
          className="lg:hidden block"
          width={24}
          height={24}
        />
      </button>
    </div>
  );
}



export default function AbeliniOccasion() {
  return (
    <section className="flex flex-col px-0 lg:px-6">
      <div className="flex flex-col container-fluid my-6">
        <div className="text-center mt-6 lg:mb-28 mb-12">
          <p className="mb-3 text-p-14 font-light text-primary tracking-wider">
            {abeliniOccasionText.textOurJewellery}
          </p>
          <h2 className="lg:text-h2 text-h2-m lg:leading-h2 leading-h2-m font-bold text-primary tracking-wider">
            {abeliniOccasionText.textAbeliniFor}
            <br />
            {abeliniOccasionText.textAnyOccasion}
          </h2>
        </div>

        <div className="grid grid-cols-1 flex flex-col lg:grid-cols-2 min-h-[600px]">
          <div className="col-span-1 flex flex-col items-start mt-[-48px] justify-between lg:mt-[48px]">
            <div className="relative lg:ml-[60px] w-[100%] z-50 lg:p-0 px-4">
              <div className="w-full">
                <Image
                  src="/assets/images/home/most_loved_engagement_1_1410x666.webp"
                  alt={abeliniOccasionText.textMostLovedEngagementRings}
                  className="w-full h-auto object-cover hidden lg:block"
                />
                <Image
                  src="/assets/images/mobile/home/most_loved_engagement_mobile_1-450x660.webp"
                  alt={abeliniOccasionText.textMostLovedEngagementRings}
                  className="object-cover lg:hidden block"
                />
              </div>
              <div className="absolute lg:top-1/2 lg:w-[300px] lg:-translate-y-1/2 lg:mr-[60px] lg:bottom-[unset] bottom-0 right-0 w-full lg:p-0 p-8">
                <h3 className="lg:text-h3 text-h3-m lg:leading-h3 leading-h3-m font-bold text-primary mb-3 tracking-wider">
                  {abeliniOccasionText.textMostLoved}
                  <br />
                  {commonText.textEngagementRings}
                </h3>

                <p className="text-p-13 font-light text-primary mb-6 tracking-wider">
                  {abeliniOccasionText.textMostLovedParagraph}
                </p>

                <Link to="engagement-rings" className="flex btn-transparent lg:w-fit justify-center">
                  <span>{commonText.textEngagementRings}</span>
                </Link>
              </div>
            </div>

            <div className="w-full lg:py-12 py-2 relative lg:ml-[48px]">
              <ImageWithProductSlider rings={engagementRings} />
            </div>
          </div>

          <div className="col-span-1 relative overflow-hidden order-[-1] lg:order-[0]">
            <Image
              src="/assets/images/home/young_woman_709x551.webp"
              loading="lazy"
              alt={abeliniOccasionText.textYoungWomanWearingJewelry}
              className="object-cover w-full h-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 flex flex-col lg:grid-cols-2 min-h-[600px]">
          <div className="col-span-1 relative overflow-hidden order-[-1] lg:order-[0] z-10 position-relative">
            <Image
              src="/assets/images/home/young_blonde_woman_707x551.webp"
              loading="lazy"
              alt={abeliniOccasionText.textBlondeWomanWearingJewelry}
              className="object-cover w-[100%] h-[100%]"
              width={707}
              height={551}
            />
          </div>
          <div className="col-span-1 flex flex-col items-start mt-[-48px] justify-between lg:mt-[48px]">
            <div className="relative lg:ml-[-48px] w-[100%] z-50 lg:px-0 px-4">
              <div className="w-full">
                <Image
                  src="/assets/images/home/plain_wedding_rings_1_1410x666.webp"
                  alt={abeliniOccasionText.textLabGrownDiamondsJewellery}
                  className="w-full h-auto object-cover hidden lg:block"
                  width={1410}
                />
                <Image
                  src="/assets/images/mobile/home/plain_wedding_rings_mobile_1-450x660.webp"
                  alt={abeliniOccasionText.textLabGrownDiamondsJewellery}
                  className="w-full sm:h-[860px] object-cover lg:hidden block "
                  width={450}
                />
              </div>

              <div className="absolute lg:top-1/2 lg:w-[340px] lg:-translate-y-1/2 lg:ml-[60px] lg:bottom-[unset] bottom-0 left-0  w-full lg:p-0 p-8">
                <h3 className="lg:text-h3 text-h3-m lg:leading-h3 leading-h3-m font-bold text-primary mb-3 tracking-wider flex justify-left">
                  {abeliniOccasionText.textInTrend}
                  <br />
                  {commonText.textLabGrownDiamonds}
                </h3>

                <p className="text-p-13 font-light text-primary mb-6 tracking-wider">
                  {abeliniOccasionText.textLabGrownDiamondsParagraph}
                </p>

                <Link
                  to="lab-grown-diamonds"
                  className="flex btn-transparent lg:w-fit justify-center"
                >
                  <span>{commonText.textLabGrownDiamonds}</span>
                </Link>
              </div>
            </div>

            <div className="w-[100%] lg:py-12 py-2 relative lg:ml-[-48px]">
              <ImageWithProductSlider rings={labGrownDiamonds} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
