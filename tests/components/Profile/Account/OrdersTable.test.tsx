import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import OrdersTable from '~/components/Profile/Account/OrdersTable';

const mockOrders = [
  {
    node: {
      id: 'gid://shopify/Order/123',
      number: '1001',
      createdAt: '2024-01-15T10:00:00Z',
      customer: { displayName: 'John Doe' },
      totalPrice: { amount: '99.99', currencyCode: 'USD' },
      lineItems: { nodes: [{ quantity: 2 }, { quantity: 1 }] },
      fulfillmentStatus: 'FULFILLED',
      financialStatus: 'PAID',
      cancelledAt: null,
    },
  },
];

const mockPageInfo = { hasNextPage: true, endCursor: 'cursor-abc' };

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
}));

jest.mock('~/lib/currency', () => ({
  formatCurrency: (amount: string, currencyCode: string) => `${currencyCode} ${amount}`,
}));

jest.mock('~/lib/orders', () => ({
  getOrderStatus: (order: { cancelledAt: string; fulfillmentStatus: string }) => {
    if (order.cancelledAt) return 'Cancelled';
    if (order.fulfillmentStatus === 'FULFILLED') return 'Delivered';
    if (order.fulfillmentStatus === 'PARTIALLY_FULFILLED' || order.fulfillmentStatus === 'IN_PROGRESS')
      return 'Shipped';
    return 'Pending';
  },
}));

describe('OrdersTable', () => {
  const defaultFetcher = {
    load: jest.fn(),
    state: 'idle' as const,
    data: null as any,
  };

  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({ orders: [], pageInfo: null });
    mockUseFetcher.mockReturnValue({ ...defaultFetcher });
    defaultFetcher.load.mockClear();
  });

  it('renders table headers', () => {
    render(<OrdersTable />);
    expect(screen.getByText('Order ID')).toBeInTheDocument();
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(screen.getByText('No. of Products')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
    expect(screen.getByText('Date Added')).toBeInTheDocument();
  });

  it('shows No orders found when orders empty', () => {
    mockUseLoaderData.mockReturnValue({ orders: [], pageInfo: null });
    render(<OrdersTable />);
    expect(screen.getByText('No orders found')).toBeInTheDocument();
  });

  it('renders order rows with data', () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: { hasNextPage: false, endCursor: null } });
    render(<OrdersTable />);
    expect(screen.getByText('##1001')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument(); // 2 + 1 quantity
    expect(screen.getByText('Delivered')).toBeInTheDocument();
    expect(screen.getByText('USD 99.99')).toBeInTheDocument();
    const viewLink = screen.getByRole('link', { name: 'View Order' });
    expect(viewLink).toHaveAttribute('href', '/account/orders/123');
  });

  it('renders Continue link to account', () => {
    render(<OrdersTable />);
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/account');
  });

  it('shows Load more button when hasNextPage', () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: mockPageInfo });
    render(<OrdersTable />);
    const loadMoreBtn = screen.getByRole('button', { name: 'Load more' });
    expect(loadMoreBtn).toBeInTheDocument();
    expect(loadMoreBtn).not.toBeDisabled();
  });

  it('does not show Load more when no hasNextPage', () => {
    mockUseLoaderData.mockReturnValue({
      orders: mockOrders,
      pageInfo: { hasNextPage: false, endCursor: null },
    });
    render(<OrdersTable />);
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  });

  it('calls fetcher.load with cursor when Load more clicked', () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: mockPageInfo });
    render(<OrdersTable />);
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(defaultFetcher.load).toHaveBeenCalledWith('?cursor=cursor-abc');
  });

  it('shows Loading… and disables button when fetcher loading', () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: mockPageInfo });
    mockUseFetcher.mockReturnValue({ ...defaultFetcher, state: 'loading' });
    render(<OrdersTable />);
    expect(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
  });

  it('appends new orders when fetcher.data returns next page', async () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: mockPageInfo });
    const fetcher = {
      ...defaultFetcher,
      data: null as any,
    };
    mockUseFetcher.mockReturnValue(fetcher);
    const { rerender } = render(<OrdersTable />);
    expect(screen.getAllByRole('row').length).toBe(2); // header + 1 order

    fetcher.data = {
      orders: [
        {
          node: {
            id: 'gid://shopify/Order/456',
            number: '1002',
            createdAt: '2024-01-16T12:00:00Z',
            customer: { displayName: 'Jane Doe' },
            totalPrice: { amount: '49.99', currencyCode: 'USD' },
            lineItems: { nodes: [{ quantity: 1 }] },
            fulfillmentStatus: 'PENDING',
            financialStatus: 'PENDING',
            cancelledAt: null,
          },
        },
      ],
      pageInfo: { hasNextPage: false, endCursor: null },
    };
    mockUseFetcher.mockReturnValue({ ...fetcher });
    rerender(<OrdersTable />);

    await waitFor(() => {
      expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    });
    expect(screen.getByText('##1002')).toBeInTheDocument();
  });

  it('formats date with toLocaleDateString', () => {
    mockUseLoaderData.mockReturnValue({
      orders: mockOrders,
      pageInfo: { hasNextPage: false, endCursor: null },
    });
    render(<OrdersTable />);
    const dateStr = new Date('2024-01-15T10:00:00Z').toLocaleDateString();
    expect(screen.getByText(dateStr)).toBeInTheDocument();
  });

  it('shows Cancelled when order has cancelledAt', () => {
    mockUseLoaderData.mockReturnValue({
      orders: [
        {
          node: {
            ...mockOrders[0].node,
            cancelledAt: '2024-01-14T00:00:00Z',
            fulfillmentStatus: 'FULFILLED',
          },
        },
      ],
      pageInfo: null,
    });
    render(<OrdersTable />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('does not call fetcher.load when endCursor is null and Load more clicked', () => {
    mockUseLoaderData.mockReturnValue({
      orders: mockOrders,
      pageInfo: { hasNextPage: true, endCursor: null },
    });
    render(<OrdersTable />);
    const loadMoreBtn = screen.getByRole('button', { name: 'Load more' });
    fireEvent.click(loadMoreBtn);
    expect(defaultFetcher.load).not.toHaveBeenCalled();
  });

  it('handles undefined orders and pageInfo from loader', () => {
    mockUseLoaderData.mockReturnValue({ orders: undefined, pageInfo: undefined });
    render(<OrdersTable />);
    expect(screen.getByText('No orders found')).toBeInTheDocument();
  });

  it('does not append when fetcher.data has no orders', async () => {
    mockUseLoaderData.mockReturnValue({ orders: mockOrders, pageInfo: mockPageInfo });
    const fetcher = { ...defaultFetcher, data: null as any };
    mockUseFetcher.mockReturnValue(fetcher);
    const { rerender } = render(<OrdersTable />);
    expect(screen.getAllByRole('row').length).toBe(2);
    fetcher.data = { success: true };
    mockUseFetcher.mockReturnValue({ ...fetcher });
    rerender(<OrdersTable />);
    await waitFor(() => {});
    expect(screen.getAllByRole('row').length).toBe(2);
  });
});
