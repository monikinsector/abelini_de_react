import React from 'react';
import { render, screen } from '@testing-library/react';
import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';

describe('ProfileBreadcrumbs', () => {
  const mockData = [
    { label: 'Home', href: '/' },
    { label: 'Account', href: '/account' },
    { label: 'My Wish List', href: '/checkout/wishlist' },
  ];

  describe('with data prop', () => {
    it('renders breadcrumb links for non-last items', () => {
      render(<ProfileBreadcrumbs data={mockData} />);
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
      expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account');
    });

    it('renders last breadcrumb as current page', () => {
      render(<ProfileBreadcrumbs data={mockData} />);
      expect(screen.getByText('My Wish List')).toBeInTheDocument();
    });

    it('renders with correct section styling', () => {
      const { container } = render(<ProfileBreadcrumbs data={mockData} />);
      const section = container.querySelector('section');
      expect(section).toHaveClass('bg-[#f4f4f4]', 'border-b', 'border-b-gray-300');
    });
  });

  describe('with title prop', () => {
    it('renders title when provided', () => {
      render(<ProfileBreadcrumbs title="My Account" data={mockData} />);
      expect(screen.getByRole('heading', { name: 'My Account' })).toBeInTheDocument();
    });

    it('applies justify-between when title is present', () => {
      const { container } = render(<ProfileBreadcrumbs title="My Account" data={mockData} />);
      const innerDiv = container.querySelector('.flex.container');
      expect(innerDiv).toHaveClass('justify-between');
    });
  });

  describe('without data', () => {
    it('renders section when data is empty array (Breadcrumb returns null)', () => {
      const { container } = render(<ProfileBreadcrumbs data={[]} />);
      const section = container.querySelector('section');
      expect(section).toBeInTheDocument();
    });
  });
});
