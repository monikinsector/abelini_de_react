import React from 'react';
import { render, screen } from '@testing-library/react';
import AccountPage from '~/routes/($locale).account._index';
import * as AccountRoute from '~/routes/($locale).account._index';

const mockRedirect = jest.fn();
jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  redirect: (...args: any[]) => mockRedirect(...args),
}));

jest.mock('~/components/Profile/Common/Breadcrumbs', () => ({
  __esModule: true,
  default: ({ title, data }: { title?: string; data?: { label: string; href: string }[] }) => (
    <nav data-testid="profile-breadcrumbs">
      {title && <h1>{title}</h1>}
      {data?.map((item, i) => (
        <a key={i} href={item.href}>
          {item.label}
        </a>
      ))}
    </nav>
  ),
}));

jest.mock('~/components/Profile/Account/AccountSections', () => ({
  __esModule: true,
  default: () => (
    <section data-testid="account-sections">
      <span>Account sections</span>
    </section>
  ),
}));

const createRequest = (url: string) => ({
  url,
  method: 'GET',
  formData: () => Promise.resolve(new FormData()),
});

describe('Account route page', () => {
  beforeEach(() => {
    mockRedirect.mockImplementation((url: string) => {
      const err = new Error('Redirect') as Error & { url?: string };
      err.url = url;
      throw err;
    });
  });

  it('renders page with breadcrumbs and account sections', () => {
    render(<AccountPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('account-sections')).toBeInTheDocument();
    expect(screen.getByText('Account sections')).toBeInTheDocument();
  });

  it('renders breadcrumbs with My Account title and links', () => {
    render(<AccountPage />);
    expect(screen.getByText('My Account')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'HOME' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'ACCOUNT' })).toHaveAttribute('href', '/account');
  });
});

describe('Account loader', () => {
  it('redirects to login when not logged in', async () => {
    const loader = AccountRoute.loader as (args: any) => Promise<any>;
    const request = createRequest('https://test/account');
    await expect(
      loader({
        context: { customerAccount: { isLoggedIn: () => Promise.resolve(false) } },
        request,
      }),
    ).rejects.toThrow('Redirect');
    expect(mockRedirect).toHaveBeenCalledWith('/account/login?return_to=%2Faccount');
  });

  it('redirects with encoded return_to when path has special chars', async () => {
    const loader = AccountRoute.loader as (args: any) => Promise<any>;
    const request = createRequest('https://test/account/orders?foo=bar');
    await expect(
      loader({
        context: { customerAccount: { isLoggedIn: () => Promise.resolve(false) } },
        request,
      }),
    ).rejects.toThrow('Redirect');
    expect(mockRedirect).toHaveBeenCalledWith('/account/login?return_to=%2Faccount%2Forders');
  });

  it('returns empty object when logged in', async () => {
    mockRedirect.mockClear();
    const loader = AccountRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: { customerAccount: { isLoggedIn: () => Promise.resolve(true) } },
      request: createRequest('https://test/account'),
    });
    expect(result).toEqual({});
    expect(mockRedirect).not.toHaveBeenCalled();
  });
});
