import React from 'react';
import { render, screen } from '@testing-library/react';
import OrderDetailPage from '~/routes/($locale).account.orders.$id';
import * as OrderDetailRoute from '~/routes/($locale).account.orders.$id';

const mockOrderNode = {
  id: 'gid://shopify/Order/123',
  createdAt: '2024-01-15T10:00:00Z',
  transactions: [{ type: 'CASH_ON_DELIVERY' }],
  shippingAddress: {
    firstName: 'John',
    lastName: 'Doe',
    address1: '123 Main St',
    address2: 'Apt 4',
    city: 'Berlin',
    zip: '10115',
    country: 'Germany',
    phoneNumber: '+49123456789',
  },
  billingAddress: {
    firstName: 'John',
    lastName: 'Doe',
    address1: '123 Main St',
    address2: 'Apt 4',
    city: 'Berlin',
    zip: '10115',
    country: 'Germany',
    phoneNumber: '+49123456789',
  },
  lineItems: {
    edges: [
      {
        node: {
          name: 'Test Product',
          sku: 'SKU001',
          quantity: 2,
          price: { amount: '25.00', currencyCode: 'USD' },
          totalPrice: { amount: '50.00', currencyCode: 'USD' },
        },
      },
    ],
  },
  discountApplications: {
    edges: [],
  },
  totalPrice: { amount: '50.00', currencyCode: 'USD' },
  subtotal: { amount: '45.45', currencyCode: 'USD' },
  totalShipping: { amount: '0.00', currencyCode: 'USD' },
  totalTax: { amount: '4.55', currencyCode: 'USD' },
};

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: jest.fn(),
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

jest.mock('~/components/Profile/Account/OrderDetails', () => ({
  __esModule: true,
  default: () => (
    <section data-testid="order-details">
      <span>Order details</span>
    </section>
  ),
}));

describe('Order detail route page', () => {
  it('renders page with breadcrumbs and order details', () => {
    render(<OrderDetailPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('order-details')).toBeInTheDocument();
    expect(screen.getByText('Order details')).toBeInTheDocument();
  });

  it('renders breadcrumbs with Order Information title', () => {
    render(<OrderDetailPage />);
    expect(screen.getByText('Order Information')).toBeInTheDocument();
  });
});

describe('Order detail loader', () => {
  it('returns orderDetails and id with zero totalDiscount when no discounts', async () => {
    const loader = OrderDetailRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                orders: {
                  edges: [
                    {
                      node: {
                        ...mockOrderNode,
                        discountApplications: { edges: [] },
                      },
                    },
                  ],
                },
              },
            },
          }),
        },
      },
      params: { id: '123' },
    });
    expect(result.success).toBe(true);
    expect(result.id).toBe('123');
    expect(result.orderDetails.totalDiscount).toEqual({ currencyCode: '', amount: 0 });
    expect(result.orderDetails.createdAt).toBe('2024-01-15T10:00:00Z');
  });

  it('passes orderId as id:params.id to query', async () => {
    const queryMock = jest.fn().mockResolvedValue({
      data: {
        customer: {
          orders: {
            edges: [{ node: { ...mockOrderNode } }],
          },
        },
      },
    });
    const loader = OrderDetailRoute.loader as (args: any) => Promise<any>;
    await loader({
      context: { customerAccount: { query: queryMock } },
      params: { id: '456' },
    });
    expect(queryMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        variables: { orderId: 'id:456' },
      }),
    );
  });

  it('computes totalDiscount when discountApplications has edges', async () => {
    const loader = OrderDetailRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                orders: {
                  edges: [
                    {
                      node: {
                        ...mockOrderNode,
                        discountApplications: {
                          edges: [
                            { node: { value: { amount: 5, currencyCode: 'USD' } } },
                            { node: { value: { amount: 3, currencyCode: 'USD' } } },
                          ],
                        },
                      },
                    },
                  ],
                },
              },
            },
          }),
        },
      },
      params: { id: '123' },
    });
    expect(result.orderDetails.totalDiscount).toEqual({ currencyCode: 'USD', amount: 8 });
  });
});
