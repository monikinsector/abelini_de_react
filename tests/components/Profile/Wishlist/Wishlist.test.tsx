import { render, screen } from '@testing-library/react';
import ProfileWishlist from '~/components/Profile/Wishlist/Wishlist';

const mockWishlistItem = {
  variant_id: 'gid://shopify/ProductVariant/123',
  quantity: 1,
  properties: [
    { key: '_Product Title', value: 'Test Ring' },
    { key: '_style_name', value: 'Test Style' },
  ],
};

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: jest.fn(),
}));

jest.mock('~/components/Profile/Wishlist/ProductCard', () => ({
  __esModule: true,
  default: ({ data }: { data: { properties: Record<string, string> } }) => (
    <div data-testid="wishlist-product-card">
      {data?.properties?.['_Product Title'] ?? 'Product'}
    </div>
  ),
}));

describe('ProfileWishlist', () => {
  const mockUseLoaderData = require('react-router').useLoaderData as jest.Mock;

  beforeEach(() => {
    mockUseLoaderData.mockClear();
  });

  describe('empty wishlist', () => {
    beforeEach(() => {
      mockUseLoaderData.mockReturnValue({ wishlist: [] });
    });

    it('renders empty state message', () => {
      render(<ProfileWishlist />);
      expect(screen.getByText(/No items in your wishlist yet/i)).toBeInTheDocument();
      expect(screen.getByText(/Save your favourite pieces here/i)).toBeInTheDocument();
    });

    it('does not render product cards', () => {
      render(<ProfileWishlist />);
      expect(screen.queryByTestId('wishlist-product-card')).not.toBeInTheDocument();
    });
  });

  describe('wishlist with items', () => {
    beforeEach(() => {
      mockUseLoaderData.mockReturnValue({ wishlist: [mockWishlistItem] });
    });

    it('renders product cards', () => {
      render(<ProfileWishlist />);
      expect(screen.getByTestId('wishlist-product-card')).toBeInTheDocument();
      expect(screen.getByText('Test Ring')).toBeInTheDocument();
    });

    it('renders grid container', () => {
      const { container } = render(<ProfileWishlist />);
      const grid = container.querySelector('.container.mx-auto.grid');
      expect(grid).toBeInTheDocument();
    });
  });
});
