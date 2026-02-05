import type {
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Layout/Footer';
import SaleBar from './Layout/Sale';
import FeatureHeader from './Layout/FeatureHeader';
import Header from './Layout/Header';
import MenuHeader from './Layout/MenuHeader';

interface MetafieldTypes {
  [key: string]: string;
}

interface HeroBannerTypes {
  [key: string]: string | {
    url: string;
    altText: string;
  };
}

interface PageLayoutProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
  children?: React.ReactNode;
  heroBanner: HeroBannerTypes;
  metafields: MetafieldTypes;
}

export interface FixedTextFormat {
  key: string;
  value: string;
}

export function PageLayout({
  heroBanner,
  metafields,
  children = null,
  footer,
}: PageLayoutProps) {
  // Guard against null/undefined from root loader (e.g. on Oxygen when data shape differs)
  const safeMetafields = metafields ?? {};
  const safeHeroBanner = heroBanner ?? {};
  const returnSpecificData = (type: object, key: string): string | {
    url: string;
    altText: string;
  } => {
    if (type == null || typeof type !== 'object') return '';
    return (type[key as keyof typeof type] as string) ?? '';
  };
  return (
    <Aside.Provider>
      <SaleBar text={returnSpecificData(safeMetafields, 'announcement_bar_text_desktop') as string} saleEndTime={returnSpecificData(safeHeroBanner, 'sale_finish_time') as string} link={returnSpecificData(safeMetafields, 'announcement_bar_link') as string}/>

      <FeatureHeader trustpilotText={returnSpecificData(safeMetafields, 'trustpilot_text') as string}/>
      <Header globalPhone={returnSpecificData(safeMetafields, 'global_phone') as string}/>
      <MenuHeader globalPhone={returnSpecificData(safeMetafields, 'global_phone') as string}/>

      <main>{children}</main>
      <Footer footer={footer} />
    </Aside.Provider>
  );
}