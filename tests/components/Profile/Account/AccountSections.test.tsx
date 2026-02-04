import React from 'react';
import { render, screen } from '@testing-library/react';
import AccountSection from '~/components/Profile/Account/AccountSections';

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
}));

describe('AccountSection', () => {
  it('renders section titles from account data', () => {
    render(<AccountSection />);
    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByText('My Orders')).toBeInTheDocument();
    expect(screen.getByText('My Wishlist')).toBeInTheDocument();
    expect(screen.getByText('Newsletter')).toBeInTheDocument();
    expect(screen.getByText('Others')).toBeInTheDocument();
  });

  it('renders links for each section', () => {
    render(<AccountSection />);
    expect(screen.getByRole('link', { name: /Modify your address book entries/i })).toHaveAttribute(
      'href',
      '/account/address-list',
    );
    expect(screen.getByRole('link', { name: /My Shopping Bag/i })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('link', { name: /View your order history/i })).toHaveAttribute(
      'href',
      '/account/orders',
    );
    expect(screen.getByRole('link', { name: /My Wishlist/i })).toHaveAttribute('href', '/checkout/wishlist');
    expect(screen.getByRole('link', { name: /Subscribe \/ unsubscribe to newsletter/i })).toHaveAttribute(
      'href',
      '/account/newsletter',
    );
  });

  it('renders Others section with Logout form', () => {
    render(<AccountSection />);
    const logoutButton = screen.getByRole('button', { name: /Logout/i });
    expect(logoutButton).toBeInTheDocument();
    const form = logoutButton.closest('form');
    expect(form).toHaveAttribute('method', 'post');
    expect(form).toHaveAttribute('action', '/account/logout');
  });

  it('renders container with grid layout', () => {
    const { container } = render(<AccountSection />);
    const section = container.querySelector('section.container.mx-auto.max-w-5xl');
    expect(section).toBeInTheDocument();
    const grid = section?.querySelector('.grid');
    expect(grid).toBeInTheDocument();
  });
});
