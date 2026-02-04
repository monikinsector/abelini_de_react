import React from 'react';
import { render, screen } from '@testing-library/react';
import OrderDetails from '~/components/Profile/Account/OrderDetails';

const mockOrderDetails = {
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
    firstName: 'Jane',
    lastName: 'Smith',
    address1: '456 Billing Ave',
    address2: '',
    city: 'Munich',
    zip: '80331',
    country: 'Germany',
    phoneNumber: null,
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
  totalDiscount: { currencyCode: 'USD', amount: 5 },
  totalPrice: { amount: '45.00', currencyCode: 'USD' },
  subtotal: { amount: '40.91', currencyCode: 'USD' },
  totalShipping: { amount: '0.00', currencyCode: 'USD' },
  totalTax: { amount: '4.09', currencyCode: 'USD' },
};

const mockUseLoaderData = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
}));

jest.mock('~/lib/currency', () => ({
  formatCurrency: (amount: string | number, currencyCode: string) => `${currencyCode} ${Number(amount).toFixed(2)}`,
}));

describe('OrderDetails', () => {
  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({
      orderDetails: mockOrderDetails,
      id: '123',
    });
  });

  it('renders Order Details heading', () => {
    render(<OrderDetails />);
    expect(screen.getByText('Order Details')).toBeInTheDocument();
  });

  it('renders order id and date', () => {
    render(<OrderDetails />);
    expect(screen.getByText(/Order ID:/)).toBeInTheDocument();
    expect(screen.getByText('123')).toBeInTheDocument();
    const dateStr = new Date('2024-01-15T10:00:00Z').toLocaleDateString();
    expect(screen.getByText(dateStr)).toBeInTheDocument();
  });

  it('renders payment method and shipping method', () => {
    render(<OrderDetails />);
    expect(screen.getByText(/Payment Method:/)).toBeInTheDocument();
    expect(screen.getByText('CASH_ON_DELIVERY')).toBeInTheDocument();
    expect(screen.getByText(/Shipping Method:/)).toBeInTheDocument();
    expect(screen.getByText('2 to 4 Working Weeks')).toBeInTheDocument();
  });

  it('renders Payment Address section with billing data', () => {
    render(<OrderDetails />);
    expect(screen.getByText('Payment Address')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('456 Billing Ave')).toBeInTheDocument();
    expect(screen.getByText('Munich,')).toBeInTheDocument();
    const paymentSection = screen.getByText('Payment Address').closest('div')?.parentElement;
    expect(paymentSection).toHaveTextContent('80331');
    expect(paymentSection).toHaveTextContent('Germany');
  });

  it('renders Shipping Address section with shipping data', () => {
    render(<OrderDetails />);
    expect(screen.getByText('Shipping Address')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('123 Main St')).toBeInTheDocument();
    expect(screen.getByText('Apt 4')).toBeInTheDocument();
    expect(screen.getByText('Berlin,')).toBeInTheDocument();
    expect(screen.getByText('10115')).toBeInTheDocument();
    expect(screen.getAllByText('Germany')).toHaveLength(2);
  });

  it('renders line items table with product data', () => {
    render(<OrderDetails />);
    expect(screen.getByText('Product Name')).toBeInTheDocument();
    expect(screen.getByText('Model')).toBeInTheDocument();
    expect(screen.getByText('Quantity')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    expect(screen.getAllByText('Total').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('SKU001')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('USD 25.00')).toBeInTheDocument();
    expect(screen.getByText('USD 50.00')).toBeInTheDocument();
  });

  it('renders order summary with subtotal, tax, shipping, discounts, total', () => {
    render(<OrderDetails />);
    expect(screen.getByText('Sub-Total')).toBeInTheDocument();
    expect(screen.getByText('USD 40.91')).toBeInTheDocument();
    expect(screen.getByText(/GST/)).toBeInTheDocument();
    expect(screen.getByText('USD 4.09')).toBeInTheDocument();
    expect(screen.getByText('Shipping')).toBeInTheDocument();
    expect(screen.getByText('Discounts')).toBeInTheDocument();
    expect(screen.getByText('USD 5.00')).toBeInTheDocument();
    expect(screen.getAllByText('Total').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('USD 45.00')).toBeInTheDocument();
  });

  it('renders Continue link to account orders', () => {
    render(<OrderDetails />);
    const link = screen.getByRole('link', { name: 'Continue' });
    expect(link).toHaveAttribute('href', '/account/orders');
  });

  it('uses totalDiscount amount and currencyCode when present', () => {
    render(<OrderDetails />);
    expect(screen.getByText('USD 5.00')).toBeInTheDocument();
  });

  it('uses 0.00 and GBP for discounts when totalDiscount missing', () => {
    mockUseLoaderData.mockReturnValue({
      orderDetails: {
        ...mockOrderDetails,
        totalDiscount: undefined,
      },
      id: '123',
    });
    render(<OrderDetails />);
    expect(screen.getByText('GBP 0.00')).toBeInTheDocument();
  });
});
