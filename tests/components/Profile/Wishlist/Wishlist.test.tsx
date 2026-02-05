import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfileWishlist from '~/components/Profile/Wishlist/Wishlist';

const mockWishlistItem = {
  variant_id: 'gid://shopify/ProductVariant/123',
  quantity: 1,
  properties: [
    { key: '_Product Title', value: 'Test Ring' },
    { key: '_style_name', value: 'Test Style' },
  ],
};

const localStorageItem = [
  {
    variant_id: 'gid://shopify/ProductVariant/456',
    quantity: 1,
    properties: [
      { key: '_Product Title', value: 'LocalStorage Ring' },
      { key: '_style_name', value: 'Local Style' },
    ],
  },
];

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
  const originalLocalStorage = window.localStorage;
  const localStorageGetItem = jest.fn();
  const localStorageRemoveItem = jest.fn();

  beforeEach(() => {
    mockUseLoaderData.mockClear();
    localStorageGetItem.mockClear();
    localStorageRemoveItem.mockClear();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: localStorageGetItem,
        removeItem: localStorageRemoveItem,
        setItem: jest.fn(),
        clear: jest.fn(),
        length: 0,
        key: jest.fn(),
      },
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'localStorage', { value: originalLocalStorage, writable: true });
  });

  describe('empty wishlist', () => {
    beforeEach(() => {
      mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: true });
      localStorageGetItem.mockReturnValue(null);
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

  describe('wishlist with items (logged in)', () => {
    beforeEach(() => {
      mockUseLoaderData.mockReturnValue({ wishlist: [mockWishlistItem], isLoggedIn: true });
      localStorageGetItem.mockReturnValue(null);
    });

    it('renders product cards from loader data', () => {
      render(<ProfileWishlist />);
      expect(screen.getByTestId('wishlist-product-card')).toBeInTheDocument();
      expect(screen.getByText('Test Ring')).toBeInTheDocument();
    });

    it('does not show Login to save wishlist when logged in', () => {
      render(<ProfileWishlist />);
      expect(screen.queryByText(/Login to save wishlist/i)).not.toBeInTheDocument();
    });

    it('renders grid container', () => {
      const { container } = render(<ProfileWishlist />);
      const grid = container.querySelector('.container.mx-auto.grid');
      expect(grid).toBeInTheDocument();
    });
  });

  describe('when user is not logged in', () => {
    beforeEach(() => {
      mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: false });
      localStorageGetItem.mockReturnValue(null);
    });

    it('shows Login to save wishlist link', () => {
      render(<ProfileWishlist />);
      expect(screen.getByText(/Login to save wishlist/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Login to save wishlist/i })).toHaveAttribute('href', '/account/login');
    });

    it('sets redirect_to cookie when Login link is clicked', async () => {
      const user = userEvent.setup();
      render(<ProfileWishlist />);
      const loginLink = screen.getByRole('link', { name: /Login to save wishlist/i });
      await user.click(loginLink);
      expect(document.cookie).toContain('redirect_to=/checkout/wishlist');
    });

    it('shows empty state when no localStorage data', () => {
      render(<ProfileWishlist />);
      expect(screen.getByText(/No items in your wishlist yet/i)).toBeInTheDocument();
    });

    it('loads and displays wishlist from localStorage when not logged in', async () => {
      localStorageGetItem.mockReturnValue(JSON.stringify(localStorageItem));
      render(<ProfileWishlist />);
      await waitFor(() => {
        expect(screen.getByText('LocalStorage Ring')).toBeInTheDocument();
      });
      expect(screen.getByTestId('wishlist-product-card')).toBeInTheDocument();
    });
  });

  describe('sync to Shopify when user logs in (localStorage has data)', () => {
    const mockFetch = jest.fn();

    beforeEach(() => {
      global.fetch = mockFetch;
      mockFetch.mockClear();
    });

    afterEach(() => {
      (global as any).fetch = undefined;
    });

    it('POSTs localStorage wishlist to /checkout/wishlist and removes from localStorage on success', async () => {
      const storedData = JSON.stringify(localStorageItem);
      localStorageGetItem.mockReturnValue(storedData);
      mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: true });
      mockFetch.mockResolvedValueOnce({ ok: true });

      render(<ProfileWishlist />);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith('/checkout/wishlist', {
          method: 'POST',
          body: JSON.stringify(storedData),
        });
      });
      await waitFor(() => {
        expect(localStorageRemoveItem).toHaveBeenCalledWith('wishlist_item');
      });
    });

    it('does not remove from localStorage when fetch response is not ok', async () => {
      const storedData = JSON.stringify(localStorageItem);
      localStorageGetItem.mockReturnValue(storedData);
      mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: true });
      mockFetch.mockResolvedValueOnce({ ok: false });

      render(<ProfileWishlist />);

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalled();
      });
      expect(localStorageRemoveItem).not.toHaveBeenCalled();
    });

    it('calls console.error when fetch rejects', async () => {
      const storedData = JSON.stringify(localStorageItem);
      localStorageGetItem.mockReturnValue(storedData);
      mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: true });
      mockFetch.mockRejectedValueOnce(new Error('Network error'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(<ProfileWishlist />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Error syncing wishlist data to the shopify:', expect.any(Error));
      });

      consoleSpy.mockRestore();
    });
  });

  describe('logged in with no localStorage data', () => {
    it('does not call fetch when isLoggedIn and no wishlist_item in localStorage', async () => {
      const mockFetch = jest.fn();
      global.fetch = mockFetch;
      mockUseLoaderData.mockReturnValue({ wishlist: [mockWishlistItem], isLoggedIn: true });
      localStorageGetItem.mockReturnValue(null);

      render(<ProfileWishlist />);

      await waitFor(() => {
        expect(screen.getByText('Test Ring')).toBeInTheDocument();
      });
      expect(mockFetch).not.toHaveBeenCalled();
      (global as any).fetch = undefined;
    });
  });
});
