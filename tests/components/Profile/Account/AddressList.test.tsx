import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddressListComponent from '~/components/Profile/Account/AddressList';

const mockAddresses = [
  {
    node: {
      id: 'gid://shopify/MailingAddress/1',
      firstName: 'John',
      lastName: 'Doe',
      address1: '123 Main St',
      address2: 'Apt 4',
      city: 'Berlin',
      province: 'Berlin',
      country: 'Germany',
      zip: '10115',
    },
  },
];

const mockDefaultAddress = {
  node: {
    id: 'gid://shopify/MailingAddress/default',
    firstName: 'Jane',
    lastName: 'Doe',
    address1: '456 Default Ave',
    address2: null,
    city: 'Munich',
    province: 'Bavaria',
    country: 'Germany',
    zip: '80331',
  },
};

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
}));

jest.mock('~/components/Profile/Common/DeleteConfirmModal', () => ({
  __esModule: true,
  default: ({
    isOpen,
    onClose,
    title,
    action,
    method,
    fields,
    confirmLabel,
    cancelLabel,
  }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    action: string;
    method: string;
    fields: Record<string, string>;
    confirmLabel?: string;
    cancelLabel?: string;
  }) =>
    isOpen ? (
      <div data-testid="delete-confirm-modal">
        <h2>{title}</h2>
        <form data-testid="delete-form" action={action} method={method}>
          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} readOnly />
          ))}
          <button type="submit">{confirmLabel}</button>
        </form>
        <button type="button" onClick={onClose}>{cancelLabel}</button>
      </div>
    ) : null,
}));

describe('AddressListComponent', () => {
  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({
      addresses: [],
      defaultAddress: { node: null },
    });
    mockUseFetcher.mockReturnValue({
      Form: ({ children, method, action }: any) => (
        <form data-testid="fetcher-form" method={method} action={action}>
          {children}
        </form>
      ),
      state: 'idle',
      data: null,
    });
  });

  it('renders section title', () => {
    render(<AddressListComponent />);
    expect(screen.getByText('Address Book Entries')).toBeInTheDocument();
  });

  it('shows no addresses when loader returns empty', () => {
    mockUseLoaderData.mockReturnValue({ addresses: [], defaultAddress: { node: null } });
    render(<AddressListComponent />);
    expect(screen.getByText('No addresses found.')).toBeInTheDocument();
  });

  it('shows default address first with Default Address badge', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: mockDefaultAddress,
    });
    render(<AddressListComponent />);
    expect(screen.getByText('Default Address')).toBeInTheDocument();
    expect(screen.getByText(/Jane Doe/)).toBeInTheDocument();
    expect(screen.getByText(/John Doe/)).toBeInTheDocument();
  });

  it('formats address lines correctly', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('123 Main St')).toBeInTheDocument();
    expect(screen.getByText('Apt 4')).toBeInTheDocument();
    expect(screen.getByText('Berlin,')).toBeInTheDocument();
    expect(screen.getByText('10115')).toBeInTheDocument();
    expect(screen.getByText('Germany')).toBeInTheDocument();
  });

  it('renders Edit link with encoded address id', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    const editLink = screen.getByRole('link', { name: 'Edit' });
    expect(editLink).toHaveAttribute('href', '/account/address-form?id=gid%3A%2F%2Fshopify%2FMailingAddress%2F1');
  });

  it('renders Delete button for each address', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    expect(deleteButtons).toHaveLength(1);
  });

  it('renders Back and New Address links', () => {
    render(<AddressListComponent />);
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/account');
    expect(screen.getByRole('link', { name: 'New Address' })).toHaveAttribute('href', '/account/address-form');
  });

  it('opens delete modal when Delete is clicked', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    expect(screen.queryByTestId('delete-confirm-modal')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByTestId('delete-confirm-modal')).toBeInTheDocument();
    expect(screen.getByText('Do you want to remove this address?')).toBeInTheDocument();
  });

  it('passes correct props to DeleteConfirmModal', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const form = screen.getByTestId('delete-form');
    expect(form).toHaveAttribute('action', '/account/address-list');
    expect(form).toHaveAttribute('method', 'DELETE');
    const hiddenInput = screen.getByDisplayValue('gid://shopify/MailingAddress/1');
    expect(hiddenInput).toHaveAttribute('name', 'addressId');
  });

  it('closes delete modal when NO is clicked', async () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByTestId('delete-confirm-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'NO' }));
    await waitFor(() => {
      expect(screen.queryByTestId('delete-confirm-modal')).not.toBeInTheDocument();
    });
  });

  it('does not duplicate default address in list', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: [{ node: mockDefaultAddress.node }],
      defaultAddress: mockDefaultAddress,
    });
    render(<AddressListComponent />);
    const defaultBadges = screen.getAllByText('Default Address');
    expect(defaultBadges).toHaveLength(1);
    expect(screen.getAllByText(/Jane Doe/)).toHaveLength(1);
  });

  it('formats address when city, zip or country are missing', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: [
        {
          node: {
            id: 'gid://shopify/MailingAddress/minimal',
            firstName: 'Min',
            lastName: 'User',
            address1: 'Only Street',
            address2: null,
            city: null,
            province: null,
            country: '',
            zip: null,
          },
        },
      ],
      defaultAddress: { node: null },
    });
    render(<AddressListComponent />);
    expect(screen.getByText('Min User')).toBeInTheDocument();
    expect(screen.getByText('Only Street')).toBeInTheDocument();
  });
});
