import { Suspense, useEffect, useRef} from 'react';
import {Await, Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import { useFetcher } from 'react-router-dom';
import { generateEventId } from '~/lib/analytics';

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
  const res = fetcher.data as { success?: boolean; message?: string, email?: string, sha256_email?: string } | undefined;

  // Clear form only on true success
  useEffect(() => {
    if (res?.success === true && formRef.current) {
      formRef.current.reset();

      if (typeof globalThis === 'undefined') return;
      // `dataLayer` is a GTM-managed global with a dynamic schema (mixed JSON/string values).
      // TypeScript cannot infer its shape reliably, so `any` is used intentionally here.
      const dataLayer = (globalThis as any).dataLayer = (globalThis as any).dataLayer || [];

        dataLayer.push({
          event: 'subscribe',
          _clear: true,
          event_data: {
            label: 'newsletter',
            location: 'footer',
          },
          id: generateEventId(),
          user: {
            email: res?.email,
            email_sha256: res?.sha256_email,
          },
        });
    }
  }, [res]);

  return (
    <nav className="footer-menu bg-bg-secondary" role="navigation">
      {/* Footer Top Section - Newsletter */}
      <div className="px-10 items-center grid lg:grid-cols-3 grid-cols-1 border-b border-t border-quinary pb-6 pt-6">
        {/* Heading */}
        <div className="flex justify-center lg:justify-start mb-6">
          <p className="text-h2-m lg:text-h2 leading-h2-m lg:leading-h2 font-bold text-primary my-4 tracking-[1px]">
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
                <div className="relative py-3 px-5 mb-4 border border-[#c3e6cb] bg-[#d4edda] text-[#155724] rounded flex items-center gap-2">
                  <Image 
                    src="/assets/images/icons/fa-check-circle.svg" 
                    alt="Check Circle" 
                    className="w-5!"
                  />
                  <span className="text-p-14">Your details submitted successfully!</span>
                </div>
              </div>
            )}

            {/* ERROR MESSAGE (Shows "Email already taken", "Invalid Domain", etc) */}
            {(res?.success === false) && (res?.message) && (
              <div className="lg:col-span-4 col-span-12">
                <div className="relative py-3 px-5 mb-4 border border-[#f5c6cb] bg-[#f8d7da] text-[#721c24] rounded flex items-center gap-2">
                    <Image 
                      src="/assets/images/icons/fa-exclamation-circle.svg" 
                      alt="Exclamation Circle" 
                      className="w-5!"
                    />
                  <span className="text-p-14">{res.message}</span>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-12 w-full gap-y-3 lg:gap-y-2 lg:gap-x-4">
              {/* Name Input */}
              <div className="lg:col-span-4 col-span-12">
                <input
                  name="name"
                  type="text"
                  placeholder="Your Name *"
                  required
                  disabled={isSubmitting}
                  className="w-full input-border"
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
                  className="w-full input-border"
                />
              </div>

              {/* Subscribe Button (Order-2 on mobile, Order-1 on desktop) */}
              <div className="lg:col-span-4 col-span-12 order-2 lg:order-1">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full btn-black"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>

              {/* Privacy Notice (Order-1 on mobile, Order-2 on desktop) */}
              <div className="col-span-12 mt-0 lg:mt-3 order-1 lg:order-2">
                <div className="flex items-center text-p-10">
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
                    className="text-secondary text-p-10 tracking-[0.3px]"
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
        <div className="border-t border-b border-primary py-6 mb-4">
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
