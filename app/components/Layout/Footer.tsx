import { Suspense, useEffect, useRef} from 'react';
import {Await, Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import { useFetcher } from 'react-router-dom';

import type {FooterQuery} from 'storefrontapi.generated';
import {
  FOOTER_SECTIONS,
  CUSTOMER_SERVICE_LINKS,
  SOCIAL_MEDIA_LINKS,
  FOOTER_LINKS,
  type FooterSection,
  type FooterLink,
  type CustomerServiceLink,
  type SocialMediaLink,
  type FooterLinkItem,
} from './Data/layout.data';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
}

export function Footer({
  footer: footerPromise,
}: Readonly<FooterProps>) {
  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className="footer">
            <FooterMenu />
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

// Footer menu data structure types are now imported from layout.data.ts

function FooterMenu() {
  const fetcher = useFetcher();
  const formRef = useRef<HTMLFormElement>(null);
  
  const isSubmitting = fetcher.state === 'submitting';
  // Standardized response check
  const res = fetcher.data as { success: boolean; message?: string } | undefined;

  // Clear form only on true success
  useEffect(() => {
    if (res?.success === true && formRef.current) {
      formRef.current.reset();
    }
  }, [res]);

  return (
    <nav className="footer-menu bg-[#f4f4f4]" role="navigation">
      {/* Footer Top Section - Newsletter */}
      <div className="px-10 items-center grid lg:grid-cols-3 grid-cols-1 gap-6 border-b border-t border-[#dee2e6] pb-6 pt-6">
        {/* Heading */}
        <div className="flex justify-center lg:justify-start m-0 lg:m-0">
          <p className="text-[30px] lg:text-[42px] leading-[48px] font-bold text-[#111111] my-[16px] tracking-[1px] capitalize">
            Stay In Touch!
          </p>
        </div>

        {/* Newsletter Form */}
        <div className="lg:col-span-2 col-span-1 mt-3 lg:mt-0">
          <fetcher.Form
            method="post"
            action="/footer/newsletter"
            ref={formRef}
            className="flex flex-col gap-3"
          >
            {/* SUCCESS MESSAGE */}
            {(res?.success === true) && (
              <div className="lg:col-span-4 col-span-12">
                <div className="relative py-[0.75rem] px-[1.25rem] mb-[1rem] border border-[#c3e6cb] bg-[#d4edda] text-[#155724] rounded-[0.25rem] flex items-center gap-2 animate-in fade-in">
                  <Image 
                    src="/assets/images/icons/fa-check-circle.svg" 
                    alt="Check Circle" 
                    className="!w-5"
                  />
                  <span className="text-[14px]">Your details submitted successfully!</span>
                </div>
              </div>
            )}

            {/* ERROR MESSAGE (Shows "Email already taken", "Invalid Domain", etc) */}
            {(res?.success === false) && (res?.message) && (
              <div className="lg:col-span-4 col-span-12">
                <div className="relative py-[0.75rem] px-[1.25rem] mb-[1rem] border border-[#f5c6cb] bg-[#f8d7da] text-[#721c24] rounded-[0.25rem] flex items-center gap-2 animate-in shake-in">
                    <Image 
                      src="/assets/images/icons/fa-exclamation-circle.svg" 
                      alt="Exclamation Circle" 
                      className="!w-5"
                    />
                  <span className="text-[14px]">{res.message}</span>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-12 w-full m-0 gap-y-3 lg:gap-x-4">


              {/* Name Input */}
              <div className="lg:col-span-4 col-span-12">
                <input
                  name="name"
                  type="text"
                  placeholder="Your Name *"
                  required
                  disabled={isSubmitting}
                  className="w-full p-2 mb-3 lg:mb-0 border-2 border-[#111] rounded-[24px] text-[14px] focus:outline-none disabled:opacity-50 bg-white"
                />
              </div>

              {/* Email Input */}
              <div className="lg:col-span-4 col-span-12">
                <input
                  name="email"
                  type="email"
                  placeholder="Your email *"
                  required
                  disabled={isSubmitting}
                  className="w-full p-2 mb-3 lg:mb-0 border-2 border-[#111] rounded-[24px] text-[14px] focus:outline-none disabled:opacity-50 bg-white"
                />
              </div>

              {/* Subscribe Button (Order-2 on mobile, Order-1 on desktop) */}
              <div className="lg:col-span-4 col-span-12 order-2 lg:order-1">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-black text-white py-2 px-4 rounded-[24px] text-[16px] font-semibold capitalize transition-all hover:bg-gray-800 disabled:bg-gray-400"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>

              {/* Privacy Notice (Order-1 on mobile, Order-2 on desktop) */}
              <div className="col-span-12 mt-0 lg:mt-3 order-1 lg:order-2">
                <div className="flex items-center text-[10px] leading-[12px]">
                  {/* Hidden checkbox logic preserved */}
                  <input
                    type="checkbox"
                    name="subcribe_agree"
                    id="subcribe-input"
                    value="1"
                    className="hidden"
                    defaultChecked
                  />
                  <label 
                    htmlFor="subcribe-input" 
                    className="m-0 text-[#626262] text-[11px] leading-[14px] tracking-[0.3px]"
                  >
                    By subscribing, some personal data such as your name and email address are collected and stored securely for the purposes of sending you order updates, special offers, and other promotional materials. For further information on how we manage your data, please see our{' '}
                    <a href="/privacy-policy#email-subscription" target="_blank" className="underline font-medium">
                      Privacy Notice
                    </a>
                  </label>
                </div>
              </div>
            </div>
          </fetcher.Form>
        </div>
      </div>

      <div className="px-4 lg:py-4 py-6">
        <div className="flex mb-12">
          <div className="flex flex-col w-full">
            <div className="grid grid-cols-2 lg:grid-cols-5 m-0">
              {FOOTER_SECTIONS.map((section: FooterSection, index: number) => (
                <div key={section.id} className="col-span-1 px-4 mb-6">
                  <h4 className="text-p-14 capitalize font-bold text-primary  lg:my-4 my-2 tracking-wider">
                    {section.title}
                  </h4>
                  <ul className="list-none p-0 m-0">
                    {section.links.map((link: FooterLink, linkIndex: number) => (
                      <li key={`${link.label}-${linkIndex}`} className="py-0.5">
                        <Link
                          to={link.href}
                          className="lg:text-secondary text-primary lg:text-p-13 text-p-14 tracking-[0.5px]"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Contact Support Section */}
        <div className="border-t border-b border-[#111111] py-6 mb-4">
          <div className="flex justify-center items-center lg:gap-24 gap-8">
            {CUSTOMER_SERVICE_LINKS.map((link: CustomerServiceLink, linkIndex: number) => (
              <Link
                key={`${link.label}-${linkIndex}`}
                to={link.href}
                className="flex flex-col items-center gap-2 text-black hover:opacity-70 transition-opacity no-underline"
              >
                <Image
                  src={link.icon}
                  alt={link.label}
                  width={28}
                  height={28}
                  className="w-7 h-7"
                />
                <p className="text-p-13 leading-p-13 capitalize m-0 text-secondary tracking-[0.5px] font-regular">
                  {link.label}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Footer Bottom Section - Social Media, Legal Links, Copyright */}
        <div className="pt-4 pb-0">
          <div className="flex flex-col items-center">
            {/* Social Media Icons */}
            <div className="flex justify-center items-center gap-x-8 mb-8 mt-2">
              {SOCIAL_MEDIA_LINKS.map((link: SocialMediaLink) => (
                <Link
                  key={link.id}
                  to={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-black hover:opacity-70 transition-opacity"
                  aria-label={link.label}
                >
                  <Image
                    src={link.icon}
                    alt={link.label}
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
                </Link>
              ))}
            </div>

            {/* Legal Links */}
            <div className="flex flex-wrap justify-center items-center text-p-13 mb-2">
              {FOOTER_LINKS.map((link: FooterLinkItem, index: number) => (
                <span key={link.id}>
                  <Link
                    to={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline lg:text-primary lg:text-p-14 text-p-16 text-quaternary lg:font-regular font-medium"
                  >
                    {link.label}
                  </Link>
                  {index < FOOTER_LINKS.length - 1 && (
                    <span className="text-primary mx-1">|</span>
                  )}
                </span>
              ))}
            </div>

            {/* Copyright */}
            <p className="text-secondary text-p-10 leading-p-10 text-center m-0 tracking-[0.5px] font-regular">
              Copyright 2026, ABELINI Ltd. All rights reserved.
              <br />
              Reg. office: 154 Abercorn Crescent, Harrow, HA20PU. Registered in
              London. Company registration no.: 10863786. VAT no: GB 285 0030
              28. ABELINI is a registered trademark No. UK3310101
            </p>
          </div>
        </div>
      </div>
    </nav>
  );
}
