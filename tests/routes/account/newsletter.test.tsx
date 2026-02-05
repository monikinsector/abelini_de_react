import React from 'react';
import { render, screen } from '@testing-library/react';
import NewsletterPage from '~/routes/($locale).account.newsletter';
import * as NewsletterRoute from '~/routes/($locale).account.newsletter';

const createRequest = (url: string, init?: { method?: string; body?: FormData }) => ({
  url,
  method: init?.method || 'GET',
  formData: () => Promise.resolve(init?.body || new FormData()),
});

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: jest.fn(),
  useFetcher: jest.fn(),
}));

jest.mock('~/components/Profile/Common/Breadcrumbs', () => ({
  __esModule: true,
  default: ({ title }: { title?: string }) => (
    <nav data-testid="profile-breadcrumbs">
      {title && <h1>{title}</h1>}
    </nav>
  ),
}));

jest.mock('~/components/Profile/Account/Newsletter', () => ({
  __esModule: true,
  default: () => (
    <section data-testid="newsletter-subs">
      <span>Newsletter form</span>
    </section>
  ),
}));

describe('Newsletter route page', () => {
  it('renders page with breadcrumbs and newsletter form', () => {
    render(<NewsletterPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('newsletter-subs')).toBeInTheDocument();
    expect(screen.getByText('Newsletter form')).toBeInTheDocument();
  });

  it('renders breadcrumbs with My Account title', () => {
    render(<NewsletterPage />);
    expect(screen.getByText('My Account')).toBeInTheDocument();
  });
});

describe('Newsletter loader', () => {
  it('returns marketingState from customer emailAddress', async () => {
    const loader = NewsletterRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          handleAuthStatus: jest.fn().mockResolvedValue(undefined),
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                emailAddress: { marketingState: 'SUBSCRIBED' },
              },
            },
          }),
        },
      },
      request: createRequest('https://test/account/newsletter'),
    });
    expect(result).toEqual({ marketingState: 'SUBSCRIBED' });
  });

  it('returns undefined marketingState when customer has no emailAddress', async () => {
    const loader = NewsletterRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          handleAuthStatus: jest.fn().mockResolvedValue(undefined),
          query: jest.fn().mockResolvedValue({
            data: { customer: {} },
          }),
        },
      },
      request: createRequest('https://test/account/newsletter'),
    });
    expect(result).toEqual({ marketingState: undefined });
  });

  it('returns undefined marketingState when customer is null', async () => {
    const loader = NewsletterRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          handleAuthStatus: jest.fn().mockResolvedValue(undefined),
          query: jest.fn().mockResolvedValue({ data: null }),
        },
      },
      request: createRequest('https://test/account/newsletter'),
    });
    expect(result).toEqual({ marketingState: undefined });
  });
});

describe('Newsletter action', () => {
  it('returns subscribe success message when subscribe is true', async () => {
    const action = NewsletterRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('subscribe', 'true');
    const result = await action({
      request: createRequest('https://test/account/newsletter', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({}),
        },
      },
    });
    expect(result).toEqual({
      message: 'You have successfully subscribed to our newsletter!',
      success: true,
    });
  });

  it('returns unsubscribe success message when subscribe is false', async () => {
    const action = NewsletterRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('subscribe', 'false');
    const result = await action({
      request: createRequest('https://test/account/newsletter', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({}),
        },
      },
    });
    expect(result).toEqual({
      message: 'You have successfully unsubscribed from our newsletter!',
      success: true,
    });
  });

  it('calls unsubscribe mutation when subscribe is false', async () => {
    const mutate = jest.fn().mockResolvedValue({});
    const action = NewsletterRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('subscribe', 'false');
    await action({
      request: createRequest('https://test/account/newsletter', { method: 'POST', body: formData }),
      context: { customerAccount: { mutate } },
    });
    expect(mutate).toHaveBeenCalledWith(expect.stringContaining('customerEmailMarketingUnsubscribe'));
  });

  it('calls subscribe mutation when subscribe is true', async () => {
    const mutate = jest.fn().mockResolvedValue({});
    const action = NewsletterRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('subscribe', 'true');
    await action({
      request: createRequest('https://test/account/newsletter', { method: 'POST', body: formData }),
      context: { customerAccount: { mutate } },
    });
    expect(mutate).toHaveBeenCalledWith(expect.stringContaining('customerEmailMarketingSubscribe'));
  });
});

describe('Newsletter meta', () => {
  it('returns title Addresses', () => {
    const meta = NewsletterRoute.meta as (args: any) => any[];
    const result = meta({} as any);
    expect(result).toEqual([{ title: 'Addresses' }]);
  });
});
