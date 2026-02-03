import {
    meta,
    buildProductTitle,
    formatSku,
    extractMetafields,
} from '~/routes/($locale).product.$handle';

describe('Product Page Helpers Logic', () => {
    describe('buildProductTitle', () => {
        it('builds a full title correctly', () => {
            const params = {
                settingType: '4 Prong',
                shape: 'Round',
                metal: '18K White Gold',
                stoneType: 'Diamond',
                uniqueWord: 'Brilliant Cut',
                category: 'Engagement Ring',
            };
            const title = buildProductTitle(params);
            expect(title).toBe('4 Prong Round 18K White Gold Diamond Brilliant Cut Engagement Ring');
        });

        it('handles missing parameters gracefully', () => {
            const params = {
                shape: 'Oval',
                metal: 'Platinum',
                category: 'Ring',
            };
            const title = buildProductTitle(params);
            expect(title).toBe('Oval Platinum Ring');
        });

        it('prevents double spaces with partial parameters', () => {
            const params = {
                settingType: 'Halo',
                category: 'Ring',
            };
            const title = buildProductTitle(params);
            expect(title).toBe('Halo Ring');
        });
    });

    describe('formatSku', () => {
        it('strips the metal code from complex 3+ part SKUs', () => {
            expect(formatSku('RINE3170_9KW_MSNT_EMR')).toBe('RINE3170-MSNT-EMR');
            expect(formatSku('AAA_BBB_CCC')).toBe('AAA-CCC');
        });

        it('handles simple SKUs without underscores', () => {
            expect(formatSku('ABC1234')).toBe('ABC1234');
        });

        it('replaces single underscores with dashes (preserving both parts)', () => {
            expect(formatSku('SKU_TEST')).toBe('SKU-TEST');
        });

        it('returns empty string for null/undefined', () => {
            expect(formatSku(null)).toBe('');
            expect(formatSku(undefined)).toBe('');
        });
    });

    describe('extractMetafields', () => {
        it('converts Shopify metafield array to record object', () => {
            const mockMetafields = [
                { key: 'color', value: 'red' },
                { key: 'breadcrumb', value: '["Home", "Products"]' },
            ];
            const result = extractMetafields(mockMetafields);
            expect(result).toEqual({
                color: 'red',
                breadcrumb: '["Home", "Products"]',
            });
        });

        it('returns empty object for empty input', () => {
            expect(extractMetafields([])).toEqual({});
            // @ts-ignore
            expect(extractMetafields(null)).toEqual({});
        });
    });

    describe('meta function', () => {
        const mockData = {
            product: {
                title: 'Mock Product',
                handle: 'mock-product',
                description: 'Mock description',
                seo: {
                    title: 'SEO Title',
                    description: 'SEO Description',
                },
            },
        };

        it('uses SEO fields when available', () => {
            const metaTags = meta({ data: mockData } as any);

            const titleTag = metaTags.find((t: any) => 'title' in t);
            const descTag = metaTags.find((t: any) => 'name' in t && t.name === 'description');

            expect(titleTag).toEqual({ title: 'SEO Title' });
            expect(descTag).toEqual({ name: 'description', content: 'SEO Description' });
        });

        it('falls back to product title and description', () => {
            const dataWithoutSeo = {
                product: {
                    title: 'Plain Product',
                    handle: 'plain-product',
                    description: 'Plain description',
                    seo: {},
                },
            };

            const metaTags = meta({ data: dataWithoutSeo } as any);

            const titleTag = metaTags.find((t: any) => 'title' in t);
            const descTag = metaTags.find((t: any) => 'name' in t && t.name === 'description');

            expect(titleTag).toEqual({ title: 'Plain Product | Abelini' });
            expect(descTag).toEqual({ name: 'description', content: 'Plain description' });
        });

        it('handles canonical URL correctly', () => {
            const metaTags = meta({ data: mockData } as any);
            const canonicalTag = metaTags.find((t: any) => 'rel' in t && t.rel === 'canonical');

            expect(canonicalTag).toEqual({
                rel: 'canonical',
                href: '/products/mock-product',
            });
        });

        it('includes noindex if specified in SEO', () => {
            const dataWithNoIndex = {
                product: {
                    seo: { noindex: true },
                },
            };
            const metaTags = meta({ data: dataWithNoIndex } as any);
            const robotsTag = metaTags.find((t: any) => 'name' in t && t.name === 'robots');
            expect(robotsTag).toEqual({ name: 'robots', content: 'noindex, nofollow' });
        });
    });
});
