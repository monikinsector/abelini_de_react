import type { subscribe } from "graphql";

// Type definitions for footer data structures
export interface FooterLink {
  label: string;
  href: string;
  target?: '_blank' | '_self';
}

export interface FooterSection {
  id: number;
  title: string;
  links: FooterLink[];
}

export interface SocialMediaLink {
  id: number;
  label: string;
  href: string;
  icon: string;
}

export interface CustomerServiceLink {
  id: number;
  label: string;
  href: string;
  icon: string;
}

export interface FooterLinkItem {
  id: number;
  label: string;
  href: string;
  icon: string;
}

// Footer sections data
export const FOOTER_SECTIONS: FooterSection[] = [
  {
    id: 1,
    title: 'About Abelini',
    links: [
      {label: 'About Us', href: 'information/about-us'},
      {label: 'Customer Reviews', href: 'information/customer-reviews', target: '_blank'},
      {label: 'Ethical Jewellery', href: 'information/ethical-jewellery'},
      {label: 'Fair Price Guarantee', href: 'information/fair-price-guarantee'},
      {label: 'Virtual Try', href: 'information/virtual-try'},
      {label: 'Terms & Conditions', href: 'information/terms-of-use'},
    ],
  },
  {
    id: 2,
    title: 'Customer Care',
    links: [
      {label: 'Free Delivery', href: 'information/free-shipping'},
      {label: 'Return & Exchange', href: 'information/return-and-exchange'},
      {label: 'Warranty & Care', href: 'information/warranty-and-care'},
      {label: 'Jewellery Insurance', href: 'information/jewellery-insurance'},
      {label: 'Bespoke', href: 'information/bespoke'},
      {label: 'Sample Services', href: 'information/home-trial'},
      {label: '0% Interest Finance', href: 'information/finance'},
      {label: 'Free Resizing Service', href: 'information/free-resize-policy'},
    ],
  },
  {
    id: 3,
    title: 'Explore',
    links: [
      {label: 'Blog', href: '/blog'},
      {label: 'Customer Stories', href: '/customer-story'},
      {label: 'Birthstone By Month', href: 'information/birthstone-jewellery'},
      {label: 'Jewellery Gift Finder', href: 'information/jewellery-gift-finder'},
      {label: 'Hallmarking', href: 'information/hallmarking'},
      {label: 'Jewellery Care', href: 'information/jewellery-care'},
      {label: 'Ring Size Chart', href: 'information/ring-size-guide'},
      {label: 'Bracelet Size Guide', href: 'information/bracelet-size-guide'},
    ],
  },
  {
    id: 4,
    title: 'Guides',
    links: [
      {label: 'Engagement Ring Guide', href: '/blog/engagement-rings-buying-guide'},
      {label: 'Earrings Guide', href: '/blog/ultimate-guide-on-how-to-buy-diamond-earrings'},
      {label: 'Wedding Rings Guide', href: '/blog/ultimate-guide-on-how-to-buy-wedding-ring'},
      {label: 'Diamond Ring Guide', href: '/blog/diamond-ring-buying-guide'},
      {label: 'Diamond Guide', href: 'information/diamond-education'},
      {label: 'Metal Guide', href: 'information/metal-guide'},
      {label: 'Bracelet Guide', href: '/blog/ultimate-guide-on-how-to-buy-a-bracelet'},
      {label: 'Necklace Size Guide', href: 'information/necklace-size-guide'},
    ],
  },
  {
    id: 5,
    title: 'Contact Us',
    links: [
      {label: 'Customer Service', href: 'information/contact-us'},
      {label: '+44 (0) 2038051270', href: 'tel:+442038051270'},
      {label: 'sales@abelini.com', href: 'mailto:sales@abelini.com'},
      {label: 'Live Chat', href: '/javascript:$zopim.livechat.window.show();'},
      {label: 'Visit Our Store', href: 'information/book-appointment'},
      {label: "FAQ's", href: 'information/faq'},
    ],
  },
];

// Social media links data
export const SOCIAL_MEDIA_LINKS: SocialMediaLink[] = [
  {
    id: 1,
    label: 'Facebook',
    href: 'https://www.facebook.com/abelinijewel/',
    icon: '/assets/images/icons/facebook.svg',
  },
  {
    id: 2,
    label: 'Pinterest',
    href: 'https://uk.pinterest.com/abelinijewellery/',
    icon: '/assets/images/icons/pinterest.svg',
  },
  {
    id: 3,
    label: 'Instagram',
    href: 'https://www.instagram.com/abelinijewellery/',
    icon: '/assets/images/icons/instagram.svg',
  },
  {
    id: 4,
    label: 'YouTube',
    href: 'https://www.youtube.com/channel/UCdfnfdsPrWJF6wJJu7d13qA',
    icon: '/assets/images/icons/youtube.svg',
  },
];

// Customer service links data
export const CUSTOMER_SERVICE_LINKS: CustomerServiceLink[] = [
  {
    id: 1,
    label: 'Store',
    href: '/book-appointment',
    icon: '/assets/images/icons/store.svg',
  },
  {
    id: 2,
    label: 'Live Chat',
    href: '/javascript:$zopim.livechat.window.show();',
    icon: '/assets/images/icons/chat.svg',
  },
  {
    id: 3,
    label: 'Call Us',
    href: 'tel:+442038051270',
    icon: '/assets/images/icons/call-us.svg',
  },
  {
    id: 4,
    label: 'Email Us',
    href: 'mailto:sales@abelini.com',
    icon: '/assets/images/icons/email.svg',
  },
];

// Footer legal links data
export const FOOTER_LINKS: FooterLinkItem[] = [
  {
    id: 1,
    label: 'Cookie Policy',
    href: 'information/cookie-policy',
    icon: '/assets/images/icons/cookie.svg',
  },
  {
    id: 2,
    label: 'Privacy Notice',
    href: 'information/privacy-policy',
    icon: '/assets/images/icons/privacy.svg',
  },
  {
    id: 3,
    label: 'Company Details',
    href: '/company-details',
    icon: '/assets/images/icons/company.svg',
  },
  {
    id: 4,
    label: 'Sitemap',
    href: '/sitemap',
    icon: '/assets/images/icons/sitemap.svg',
  },
];

export const textSubscribe = {
    stayInTouch: 'Stay In Touch!',
    yourName: 'Your Name *',
    yourEmail: 'Your email *',
    subscribing: 'Subscribing...',
    subscribe: 'Subscribe',
    privacyNoticeText: 'By subscribing, some personal data such as your name and email address are collected and stored securely for the purposes of sending you order updates, special offers, and other promotional materials. For further information on how we manage your data, please see our <a href="/privacy-policy#email-subscription" target="_blank" className="underline font-medium">Privacy Notice</a>'
}