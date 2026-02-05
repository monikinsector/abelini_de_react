import React from 'react';
import { render, screen } from '@testing-library/react';
import OrdersPage from '~/routes/($locale).account.orders._index';
import * as OrdersRoute from '~/routes/($locale).account.orders._index';

const createRequest = (url: string) => ({
  url,
  method: 'GET',
  formData: () => Promise.resolve(new FormData()),
});

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: jest.fn(),
  useFetcher: jest.fn(),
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

jest.mock('~/components/Profile/Account/OrdersTable', () => ({
  __esModule: true,
  default: () => (
    <section data-testid="orders-table">
      <span>Orders table</span>
    </section>
  ),
}));

describe('Orders route page', () => {
  it('renders page with breadcrumbs and orders table', () => {
    render(<OrdersPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('orders-table')).toBeInTheDocument();
    expect(screen.getByText('Orders table')).toBeInTheDocument();
  });

  it('renders breadcrumbs with Order History and links', () => {
    render(<OrdersPage />);
    expect(screen.getByText('Order History')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'HOME' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'ACCOUNT' })).toHaveAttribute('href', '/account');
    expect(screen.getByRole('link', { name: 'ORDER HISTORY' })).toHaveAttribute('href', '/account/orders');
  });
});

describe('Orders loader', () => {
  it('returns error when query has errors', async () => {
    const loader = OrdersRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      request: createRequest('https://test/account/orders'),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({ errors: [{ message: 'GraphQL error' }] }),
        },
      },
    });
    expect(result).toEqual({ success: false, error: 'GraphQL error' });
  });

  it('returns orders and pageInfo when query succeeds', async () => {
    const edges = [
      {
        node: {
          id: 'gid://shopify/Order/1',
          number: '1001',
          createdAt: '2024-01-15T10:00:00Z',
          customer: { displayName: 'John Doe' },
          totalPrice: { amount: '99.99', currencyCode: 'USD' },
          lineItems: { nodes: [{ quantity: 2 }] },
          fulfillmentStatus: 'FULFILLED',
          financialStatus: 'PAID',
          cancelledAt: null,
        },
      },
    ];
    const pageInfo = { hasNextPage: true, endCursor: 'cursor123' };
    const loader = OrdersRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      request: createRequest('https://test/account/orders'),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                orders: { edges, pageInfo },
              },
            },
          }),
        },
      },
    });
    expect(result.success).toBe(true);
    expect(result.orders).toEqual(edges);
    expect(result.pageInfo).toEqual(pageInfo);
  });

  it('passes cursor from URL to query when cursor param present', async () => {
    const queryMock = jest.fn().mockResolvedValue({
      data: { customer: { orders: { edges: [], pageInfo: { hasNextPage: false, endCursor: null } } } },
    });
    const loader = OrdersRoute.loader as (args: any) => Promise<any>;
    await loader({
      request: createRequest('https://test/account/orders?cursor=abc123'),
      context: { customerAccount: { query: queryMock } },
    });
    expect(queryMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        variables: { first: 10, after: 'abc123' },
      }),
    );
  });

  it('passes null cursor when no cursor param', async () => {
    const queryMock = jest.fn().mockResolvedValue({
      data: { customer: { orders: { edges: [], pageInfo: null } } },
    });
    const loader = OrdersRoute.loader as (args: any) => Promise<any>;
    await loader({
      request: createRequest('https://test/account/orders'),
      context: { customerAccount: { query: queryMock } },
    });
    expect(queryMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        variables: { first: 10, after: null },
      }),
    );
  });

  it('returns empty orders and null pageInfo when customer orders missing', async () => {
    const loader = OrdersRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      request: createRequest('https://test/account/orders'),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({ data: { customer: null } }),
        },
      },
    });
    expect(result.success).toBe(true);
    expect(result.orders).toEqual([]);
    expect(result.pageInfo).toBeNull();
  });
});

describe('Orders meta', () => {
  it('returns title Orders', () => {
    const meta = OrdersRoute.meta as (args: any) => any[];
    const result = meta({} as any);
    expect(result).toEqual([{ title: 'Orders' }]);
  });
});
