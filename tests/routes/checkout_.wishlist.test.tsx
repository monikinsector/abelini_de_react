import React from 'react';
import { render, screen } from '@testing-library/react';
import WishlistPage from '~/routes/($locale).checkout_.wishlist';

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: jest.fn(() => ({ wishlist: [], isLoggedIn: false })),
}));

jest.mock('~/components/Profile/Common/Breadcrumbs', () => ({
  __esModule: true,
  default: ({ data }: { data: { label: string; href: string }[] }) => (
    <nav data-testid="profile-breadcrumbs" aria-label="Breadcrumb">
      {data?.map((item, i) => (
        <a key={i} href={item.href}>{item.label}</a>
      ))}
    </nav>
  ),
}));

describe('Wishlist page (checkout_.wishlist)', () => {
  const mockUseLoaderData = require('react-router').useLoaderData as jest.Mock;

  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: false });
  });

  it('renders the wishlist page with breadcrumbs and wishlist content', () => {
    render(<WishlistPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByText(/No items in your wishlist yet/i)).toBeInTheDocument();
  });

  it('renders breadcrumbs with correct labels and links', () => {
    render(<WishlistPage />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
    expect(screen.getByRole('link', { name: 'My Wish List' })).toHaveAttribute('href', '/checkout/wishlist');
  });

  it('shows Login to save wishlist when user is not logged in', () => {
    mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: false });
    render(<WishlistPage />);
    expect(screen.getByText(/Login to save wishlist/i)).toBeInTheDocument();
  });

  it('does not show Login to save wishlist when user is logged in', () => {
    mockUseLoaderData.mockReturnValue({ wishlist: [], isLoggedIn: true });
    render(<WishlistPage />);
    expect(screen.queryByText(/Login to save wishlist/i)).not.toBeInTheDocument();
  });
});
