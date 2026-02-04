import { accountSections } from '~/components/Profile/Account/Data/account.data';

describe('account.data', () => {
  it('exports accountSections array', () => {
    expect(Array.isArray(accountSections)).toBe(true);
    expect(accountSections.length).toBeGreaterThan(0);
  });

  it('each section has title and links array', () => {
    accountSections.forEach((section) => {
      expect(section).toHaveProperty('title');
      expect(section).toHaveProperty('links');
      expect(Array.isArray(section.links)).toBe(true);
      section.links.forEach((link) => {
        expect(link).toHaveProperty('name');
        expect(link).toHaveProperty('href');
      });
    });
  });

  it('includes My Profile, My Orders, My Wishlist, Newsletter sections', () => {
    const titles = accountSections.map((s) => s.title);
    expect(titles).toContain('My Profile');
    expect(titles).toContain('My Orders');
    expect(titles).toContain('My Wishlist');
    expect(titles).toContain('Newsletter');
  });

  it('My Profile has address book link', () => {
    const myProfile = accountSections.find((s) => s.title === 'My Profile');
    expect(myProfile).toBeDefined();
    const addressLink = myProfile!.links.find((l) => l.href === '/account/address-list');
    expect(addressLink?.name).toMatch(/address book/i);
  });

  it('My Orders has cart and order history links', () => {
    const myOrders = accountSections.find((s) => s.title === 'My Orders');
    expect(myOrders).toBeDefined();
    expect(myOrders!.links.some((l) => l.href === '/cart')).toBe(true);
    expect(myOrders!.links.some((l) => l.href === '/account/orders')).toBe(true);
  });

  it('My Wishlist has wishlist link', () => {
    const wishlist = accountSections.find((s) => s.title === 'My Wishlist');
    expect(wishlist).toBeDefined();
    expect(wishlist!.links.some((l) => l.href === '/checkout/wishlist')).toBe(true);
  });

  it('Newsletter has newsletter link', () => {
    const newsletter = accountSections.find((s) => s.title === 'Newsletter');
    expect(newsletter).toBeDefined();
    expect(newsletter!.links.some((l) => l.href === '/account/newsletter')).toBe(true);
  });
});
