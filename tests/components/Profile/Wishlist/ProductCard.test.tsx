import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import WishlistProductCard from '~/components/Profile/Wishlist/ProductCard';

const mockData = {
  variant_id: 'gid://shopify/ProductVariant/123',
  quantity: 1,
  properties: {
    '_Product Image': '/image.jpg',
    _style_name: 'Test Style',
    '_Product Title': 'Test Ring',
    '_Product URL': '/products/test-ring',
    _price_param: '{}',
    Metal: 'Gold',
    'Stone Type': 'Diamond',
  },
};

const mockUseFetcher = jest.fn();

jest.mock('@shopify/hydrogen', () => {
  const Image = ({ src, alt, width, ...props }: any) => (
    <img src={src} alt={alt} width={width} {...props} data-testid="hydrogen-image" />
  );

  const CartForm: any = ({ route, action, inputs, children }: any) => (
    <form
      data-testid="cart-form"
      data-route={route}
      data-action={String(action)}
      data-inputs={JSON.stringify(inputs)}
    >
      {children}
    </form>
  );

  CartForm.ACTIONS = { LinesAdd: 'LinesAdd' };

  return {
    Image,
    CartForm,
  };
});

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useFetcher: () => mockUseFetcher(),
}));

const mockCalculatePrice = jest.fn();

jest.mock('~/components/Profile/Wishlist/wishlist.data', () => ({
  __esModule: true,
  ...jest.requireActual('~/components/Profile/Wishlist/wishlist.data'),
  calculatePrice: (...args: unknown[]) => mockCalculatePrice(...args),
}));

describe('WishlistProductCard', () => {
  beforeEach(() => {
    mockUseFetcher.mockReturnValue({
      Form: ({ children, method, action }: any) => (
        <form data-testid="fetcher-form" method={method} action={action}>
          {children}
        </form>
      ),
      state: 'idle' as const,
      data: null,
    });
    mockCalculatePrice.mockReset();
    mockCalculatePrice.mockResolvedValue({ success: false });
  });

  it('renders product title and properties', () => {
    render(<WishlistProductCard data={mockData} />);
    expect(screen.getByText('Test Ring')).toBeInTheDocument();
    expect(screen.getByText('Metal: Gold')).toBeInTheDocument();
    expect(screen.getByText('Stone Type: Diamond')).toBeInTheDocument();
    expect(screen.queryByText(/Ring Size:/)).not.toBeInTheDocument();
  });

  it('renders product image with correct alt and src', () => {
    render(<WishlistProductCard data={mockData} />);
    const img = screen.getByRole('img', { name: 'Test Style' });
    expect(img).toHaveAttribute('src', '/image.jpg');
  });

  it('renders Change link with product URL', () => {
    render(<WishlistProductCard data={mockData} />);
    const changeLink = screen.getByRole('link', { name: 'Change' });
    expect(changeLink).toHaveAttribute('href', '/products/test-ring');
  });

  it('renders Add To Cart button and passes correct props to CartForm', () => {
    render(<WishlistProductCard data={mockData} />);
    expect(screen.getByRole('button', { name: 'Add To Cart' })).toBeInTheDocument();

    const cartForm = screen.getByTestId('cart-form');
    expect(cartForm).toHaveAttribute('data-route', '/cart');

    const inputs = JSON.parse(cartForm.getAttribute('data-inputs') || '{}');
    expect(inputs).toEqual({
      lines: [
        {
          merchandiseId: 'gid://shopify/ProductVariant/123',
          quantity: 1,
        },
      ],
    });
  });

  it('does not display price when calculatePrice fails', async () => {
    mockCalculatePrice.mockResolvedValueOnce({
      success: false,
      error: new Error('failed'),
    });

    render(<WishlistProductCard data={mockData} />);

    await waitFor(() => {
      expect(mockCalculatePrice).toHaveBeenCalledWith('{}');
    });

    expect(screen.queryByText(/Price:/)).not.toBeInTheDocument();
  });

  it('displays price when calculatePrice returns success', async () => {
    mockCalculatePrice.mockResolvedValueOnce({
      success: true,
      data: { product: { price: 149.99 } },
    });
    render(<WishlistProductCard data={mockData} />);
    await waitFor(() => {
      expect(screen.getByText(/Price: \$149\.99/)).toBeInTheDocument();
    });
    expect(mockCalculatePrice).toHaveBeenCalledWith('{}');
  });

  it('opens delete modal when delete button is clicked', () => {
    render(<WishlistProductCard data={mockData} />);
    const deleteBtn = screen.getByRole('img', { name: 'Delete' }).closest('button');
    expect(deleteBtn).toBeInTheDocument();
    fireEvent.click(deleteBtn!);
    expect(
      screen.getByText('Do you want to remove this product?'),
    ).toBeInTheDocument();
  });

  it('closes delete modal when NO is clicked', async () => {
    render(<WishlistProductCard data={mockData} />);
    const deleteBtn = screen.getByRole('img', { name: 'Delete' }).closest('button');
    fireEvent.click(deleteBtn!);
    expect(
      screen.getByText('Do you want to remove this product?'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'NO' }));

    await waitFor(() => {
      expect(
        screen.queryByText('Do you want to remove this product?'),
      ).not.toBeInTheDocument();
    });
  });

  it('closes delete modal when close (X) button is clicked', async () => {
    render(<WishlistProductCard data={mockData} />);
    const deleteBtn = screen.getByRole('img', { name: 'Delete' }).closest('button');
    fireEvent.click(deleteBtn!);

    const closeButton = screen.getByRole('button', { name: 'Close modal' });
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(
        screen.queryByText('Do you want to remove this product?'),
      ).not.toBeInTheDocument();
    });
  });
});
