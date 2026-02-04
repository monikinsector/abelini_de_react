import { Image, Script } from '@shopify/hydrogen';
import React, { useState, useEffect, useRef } from 'react';
import {useLoaderData} from 'react-router';
import useEmblaCarousel from 'embla-carousel-react';
import type { SwaggerReviewResponse } from '~/services/swagger.server';
import { textReviews } from './Data/common.data';

// Declare custom element for TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'etrusted-widget': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'data-etrusted-widget-id'?: string;
      };
    }
  }
  interface Window {
    Trustpilot?: {
      loadFromElement: (element: HTMLElement) => void;
    };
  }
}

const Review = () => {
  const [activeTab, setActiveTab] = useState<'trustpilot' | 'trustshop' | 'google'>('trustpilot');

  const trustpilotWidgetRef = useRef<HTMLDivElement>(null);
  const trustpilotReviewsRef = useRef<HTMLDivElement>(null);
  const etrustedWidgetRef = useRef<HTMLDivElement>(null);
  const etrustedReviewsRef = useRef<HTMLDivElement>(null);

  const { reviewsData } = useLoaderData<{ reviewsData: SwaggerReviewResponse }>();

  const [emblaRef, emblaApi] = useEmblaCarousel({loop: false});
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  const hasInitializedEmbla = useRef(false);

  const tabTransforms = {
    trustpilot: 0,
    trustshop: 100,
    google: 200
  } as const;

  useEffect(() => {
    if (!emblaApi || hasInitializedEmbla.current) return;

    hasInitializedEmbla.current = true;

    const snaps = emblaApi.scrollSnapList?.() ?? [];
    const index = emblaApi.selectedScrollSnap?.() ?? 0;

    setScrollSnaps(snaps);
    setSelectedIndex(index);

    emblaApi.on?.('select', () => {
      setSelectedIndex(emblaApi.selectedScrollSnap?.() ?? 0);
    });

    emblaApi.on?.('reInit', () => {
      setScrollSnaps(emblaApi.scrollSnapList?.() ?? []);
      setSelectedIndex(emblaApi.selectedScrollSnap?.() ?? 0);
    });
  }, [emblaApi]);

  useEffect(() => {
    const tp = globalThis.window?.Trustpilot;
    
    if (trustpilotReviewsRef.current) {
      tp?.loadFromElement(trustpilotReviewsRef.current);
    }
    
    if (trustpilotWidgetRef.current) {
      tp?.loadFromElement(trustpilotWidgetRef.current);
    }
  }, []);

  return (
    <section className="bg-bg-secondary px-4 py-8 flex justify-center">
      <Script 
        async 
        src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js" 
      />
      <Script
        async
        src="https://integrations.etrusted.com/applications/widget.js/v2"
        type="text/javascript"
      />

      <div className="container max-w-7xl">
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="w-full text-center px-2.5">
            <p className="text-p-14 font-light text-primary leading-p-14 mb-2 mt-6">{textReviews.testimonials}</p>
            <h2 className="font-bold text-h2 leading-h2 ">{textReviews.ourCustomersLoveUs}</h2>
            <p className="text-p-14 font-light leading-p-14 text-primary tracking-wider lg:mb-2 mt-3">
              {textReviews.customer_all_over_europe}
            </p>
          </div>
        </div>
         <div className="grid grid-cols-3 lg:gap-4 gap-2 mb-8 border-b border-quinary" role="tablist">
          <div className="flex items-center justify-center">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'trustpilot'}
              aria-controls="trustpilot-tabpanel"
              id="trustpilot-tab"
              className={`overflow-hidden lg:px-4 lg:py-2 min-h-[90px] border-b-5 transition-all duration-200 flex flex-col lg:block ${
                activeTab === 'trustpilot' ? 'border-tertiary' : 'border-transparent hover:border-tertiary'
              }`}
              onClick={() => setActiveTab('trustpilot')}
            >
              <Image
                src="/assets/images/reviews/trustpilot.png" 
                alt={textReviews.alt_trustpilot} 
                className="mx-auto mb-2 px-2" 
                width={130}
                height={30}
              />
              <div className="flex items-center justify-center">
                <div 
                  ref={trustpilotWidgetRef}
                  className="trustpilot-widget pointer-events-none h-[23.5px]" 
                  data-locale="en-GB"
                  data-template-id="5419b6a8b0d04a076446a9ad"
                  data-businessunit-id="5982fc490000ff0005a809d7" 
                  data-style-width="100%"
                  data-theme="light" 
                  data-style-alignment="center"
                >
                  <a href="https://uk.trustpilot.com/review/abelini.com" target="_blank" rel="noopener">
                    {textReviews.trustpilot}
                  </a>
                </div>
              </div>
            </button>
          </div>
          
          <div className="text-center">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'trustshop'}
              aria-controls="trustshop-tabpanel"
              id="trustshop-tab"
              className={`overflow-hidden lg:px-4 lg:py-2 min-h-[90px] border-b-5 transition-all duration-200 h-full ${
                activeTab === 'trustshop' ? 'border-tertiary' : 'border-transparent hover:border-tertiary'
              }`}
              onClick={() => setActiveTab('trustshop')}
            >
              <Image 
                src="/assets/images/reviews/trusted_shop.png" 
                alt={textReviews.alt_trusted_shop_logo} 
                className="mx-auto mb-2 px-2" 
                width={130} 
                height={30} 
              />
              <div className="flex items-center justify-center">
                <div 
                  ref={etrustedWidgetRef}
                  className="pointer-events-none"
                >
                  <p className="text-p-13 font-normal tracking-[0.8px] text-primary lg:text-p-14 lg:font-light">
                    Trust Shop {reviewsData?.trust_shops_total_review?.percentage}
                    <span className="lg:hidden"><br /></span>
                    <span className="hidden lg:inline"> {textReviews.pipe} </span>
                    {reviewsData?.trust_shops_total_review?.total_review} {textReviews.reviews}
                  </p>
                </div>
              </div>
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'google'}
              aria-controls="google-tabpanel"
              id="google-tab"
              className={`overflow-hidden lg:px-4 lg:py-2 min-h-[90px] border-b-5 transition-all duration-200 h-full ${
                activeTab === 'google' ? 'border-tertiary' : 'border-transparent hover:border-tertiary'
              }`}
              onClick={() => setActiveTab('google')}
            >
              <Image 
                src="/assets/images/reviews/google.png" 
                alt={textReviews.alt_google_logo} 
                className="mx-auto mb-2 px-2" 
                width={130} 
                height={30} 
              />
              <div className="flex items-center justify-center">
                <p className="text-p-13 font-normal tracking-[0.8px] text-primary lg:text-p-14 lg:font-light">
                  {textReviews.google} {reviewsData?.google_total_review?.percentage}
                  <span className="lg:hidden"><br /></span>
                  <span className="hidden lg:inline"> {textReviews.pipe} </span>
                  {reviewsData?.google_total_review?.total_review} {textReviews.reviews}
                </p>
              </div>
            </button>
          </div>
        </div>
        <div className="w-full relative">
          <div className="flex overflow-hidden">
          <div 
            className="flex w-full transition-transform duration-300 ease-in-out"
            style={{ transform: `translateX(-${tabTransforms[activeTab]}%)` }}
          >
              <div 
                id="trustpilot-tabpanel"
                role="tabpanel"
                aria-labelledby="trustpilot-tab"
                className="w-full shrink-0 px-1"
              >
                <div className="trustpilot-content">
                  <div 
                    ref={trustpilotReviewsRef}
                    className="trustpilot-widget" 
                    data-locale="en-GB"
                    data-template-id="53aa8912dec7e10d38f59f36"
                    data-businessunit-id="5982fc490000ff0005a809d7"
                    data-style-height="" 
                    data-style-width="100%" 
                    data-theme="light"
                    data-stars="1,2,3,4,5" 
                    data-review-languages="en"
                  >
                    <a
                      href="https://uk.trustpilot.com/review/abelini.com"
                      target="_blank"
                      rel="noopener"
                    >
                      {textReviews.trustpilot}
                    </a>
                  </div>
                </div>
              </div>
              <div 
                id="trustshop-tabpanel"
                role="tabpanel"
                aria-labelledby="trustshop-tab"
                className="w-full shrink-0 px-1"
              >
                <div className="trustshop-content">
                  <div ref={etrustedReviewsRef}>
                    <etrusted-widget
                      data-etrusted-widget-id="wdg-673e15ea-7c32-4a80-8a04-a688541a7c6b"
                    ></etrusted-widget>
                  </div>
                </div>
              </div>
              <div 
                id="google-tabpanel"
                role="tabpanel"
                aria-labelledby="google-tab"
                className="w-full shrink-0 px-1"
              >
                <div 
                  className="w-full relative overflow-hidden flex justify-center"
                  ref={emblaRef}
                >
                  <div
                    className="flex w-full gap-4 mx-auto lg:w-[calc(100%-120px)]"
                  >
                    {reviewsData?.google_reviews.map((review, i) => (
                      <div
                        key={review.review_id}
                        className="shrink-0 w-80 h-76 bg-white p-12 cursor-pointer relative transition-all duration-1000 border border-quinary rounded text-center flex flex-col justify-between hover:shadow-md"
                      >
                        <div className="text-center relative overflow-hidden flex flex-col">
                          {/* Star Rating Section */}
                          <div className="flex justify-center mt-3 gap-1">
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Image 
                                key={`${review.review_id}-star-${index}`}
                                src="/assets/images/icons/star.svg" 
                                alt="Star" 
                                width={20}
                                height={20}
                              />
                            ))}
                          </div>
                          <p className="text-p-14 my-4 "></p>
                          <p className="text-p-14 leading-p-16 font-light text-primary mb-2 line-clamp-4 capitalize">
                            {review.text}
                          </p>
                          {/* Author Text */}
                          <p className="text-p-12 font-medium tracking-widest text-secondary mt-auto">
                            {review.author}
                          </p>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Navigation Arrows */}
                  <button
                    onClick={scrollPrev}
                    disabled={selectedIndex === 0}
                    aria-label={textReviews.aria_label_previous}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-transparent lg:bg-primary rounded-full lg:rounded-none w-fit disabled:opacity-50 disabled:cursor-not-allowed p-3"
                  >
                    <Image
                      src="/assets/images/icons/arrow-left-white.svg"
                      alt={textReviews.alt_previous}
                      className="lg:block hidden"
                      width={24}
                      height={24}
                    />
                    <Image
                      src="/assets/images/icons/arrow-left-black.svg"
                      alt={textReviews.alt_previous}
                      className="lg:hidden block"
                      width={24}
                      height={24}
                    />
                  </button>

                  <button
                    onClick={scrollNext}
                    disabled={selectedIndex === scrollSnaps.length - 1}
                    aria-label={textReviews.aria_label_next}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-transparent lg:bg-primary rounded-full lg:rounded-none w-fit disabled:opacity-50 disabled:cursor-not-allowed p-3"
                  >
                    <Image
                      src="/assets/images/icons/arrow-right-white.svg"
                      alt={textReviews.alt_next}
                      className="lg:block hidden"
                      width={24}
                      height={24}
                    />
                    <Image
                      src="/assets/images/icons/arrow-right-black.svg"
                      alt={textReviews.alt_next}
                      className="lg:hidden block"
                      width={24}
                      height={24}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Review;