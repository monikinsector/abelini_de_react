import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AddressListPage from '~/routes/($locale).account.address-list';
import * as AddressListRoute from '~/routes/($locale).account.address-list';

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
      phoneNumber: '+49123456789',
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
    phoneNumber: null,
  },
};

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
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

const mockUseFetcherForm = jest.fn();
jest.mock('~/components/Profile/Account/AddressList', () => ({
  __esModule: true,
  default: function MockAddressListComponent() {
    const { addresses = [], defaultAddress } = mockUseLoaderData();
    const fetcher = mockUseFetcher();
    const [deleteModal, setDeleteModal] = React.useState({ open: false, addressId: null as string | null });

    const allAddresses: { node: any; isDefault: boolean }[] = [];
    if (defaultAddress?.node) {
      allAddresses.push({ node: defaultAddress.node, isDefault: true });
    }
    (addresses || []).forEach(({ node }: { node: any }) => {
      if (!defaultAddress?.node || node.id !== defaultAddress.node.id) {
        allAddresses.push({ node, isDefault: false });
      }
    });

    return (
      <section data-testid="address-list-component">
        <h2>Address Book Entries</h2>
        {allAddresses.length > 0 ? (
          <div data-testid="addresses-container">
            {allAddresses.map(({ node: addr, isDefault }) => (
              <div key={addr.id} data-testid={`address-${addr.id}`}>
                {isDefault && <span>Default Address</span>}
                <span>{addr.firstName} {addr.lastName}</span>
                <a href={`/account/address-form?id=${encodeURIComponent(addr.id)}`}>Edit</a>
                <button type="button" onClick={() => setDeleteModal({ open: true, addressId: addr.id })}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>No addresses found.</p>
        )}
        <a href="/account">Back</a>
        <a href="/account/address-form">New Address</a>
        {deleteModal.open && deleteModal.addressId && (
          <div data-testid="delete-modal">
            <button type="button" onClick={() => setDeleteModal({ open: false, addressId: null })}>Close</button>
          </div>
        )}
      </section>
    );
  },
}));

describe('Address List route page', () => {
  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({
      addresses: [],
      defaultAddress: { node: null },
    });
    mockUseFetcher.mockReturnValue({
      Form: ({ children, method, action }: any) => (
        <form data-testid="fetcher-form" method={method} action={action}>{children}</form>
      ),
      state: 'idle',
      data: null,
    });
  });

  it('renders page with breadcrumbs and address list section', () => {
    render(<AddressListPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('address-list-component')).toBeInTheDocument();
    expect(screen.getByText('Address Book Entries')).toBeInTheDocument();
  });

  it('shows no addresses when loader returns empty', () => {
    mockUseLoaderData.mockReturnValue({ addresses: [], defaultAddress: { node: null } });
    render(<AddressListPage />);
    expect(screen.getByText('No addresses found.')).toBeInTheDocument();
  });

  it('shows addresses and default badge when loader returns data', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: mockDefaultAddress,
    });
    render(<AddressListPage />);
    expect(screen.getByTestId('addresses-container')).toBeInTheDocument();
    expect(screen.getByText('Default Address')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
  });

  it('has Edit and Delete for each address and New Address / Back links', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListPage />);
    const editLinks = screen.getAllByRole('link', { name: 'Edit' });
    expect(editLinks.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: 'New Address' })).toHaveAttribute('href', '/account/address-form');
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/account');
  });

  it('opens delete modal when Delete is clicked', () => {
    mockUseLoaderData.mockReturnValue({
      addresses: mockAddresses,
      defaultAddress: { node: null },
    });
    render(<AddressListPage />);
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByTestId('delete-modal')).toBeInTheDocument();
  });
});

describe('Address List loader', () => {
  it('returns error when customerAccount query has errors', async () => {
    const loader = AddressListRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({ errors: [{ message: 'GraphQL error' }] }),
        },
      },
    });
    expect(result).toEqual({ error: 'GraphQL error' });
  });

  it('returns addresses and defaultAddress when query succeeds', async () => {
    const edges = mockAddresses;
    const defaultNode = mockDefaultAddress.node;
    const loader = AddressListRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                addresses: { edges },
                defaultAddress: defaultNode,
              },
            },
          }),
        },
      },
    });
    expect(result.addresses).toEqual(edges);
    expect(result.defaultAddress).toEqual({ node: defaultNode });
  });
});

describe('Address List action', () => {
  const createRequest = (method: string, body?: FormData) => ({
    method,
    url: 'https://test',
    formData: () => Promise.resolve(body || new FormData()),
  });

  it('returns error when method is not DELETE', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const result = await action({
      request: createRequest('POST'),
      context: {},
    });
    expect(result).toEqual({ error: 'Method not allowed' });
  });

  it('returns error when addressId is missing', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {},
      },
    });
    expect(result).toEqual({ error: 'Address ID is required' });
  });

  it('returns error when mutation has userErrors', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', encodeURIComponent('gid://shopify/MailingAddress/1'));
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressDelete: {
                userErrors: [{ message: 'Cannot delete default address' }],
                deletedAddressId: null,
              },
            },
          }),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ error: 'Cannot delete default address' });
  });

  it('returns error when deletedAddressId is missing', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/1');
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressDelete: {
                userErrors: [],
                deletedAddressId: null,
              },
            },
          }),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ error: 'Address deletion failed' });
  });

  it('returns success when delete succeeds', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', encodeURIComponent('gid://shopify/MailingAddress/1'));
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressDelete: {
                userErrors: [],
                deletedAddressId: 'gid://shopify/MailingAddress/1',
              },
            },
          }),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ success: true });
  });

  it('returns error when mutate throws', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/1');
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockRejectedValue(new Error('Network error')),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ error: 'Network error' });
  });

  it('returns error when mutate returns graphql errors array', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/1');
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: null,
            errors: [{ message: 'GraphQL error' }],
          }),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ error: 'GraphQL error' });
  });

  it('returns unknown error when catch gets non-Error', async () => {
    const action = AddressListRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/1');
    const result = await action({
      request: createRequest('DELETE', formData),
      context: {
        customerAccount: {
          mutate: jest.fn().mockRejectedValue('string error'),
          i18n: { language: 'EN' },
        },
      },
    });
    expect(result).toEqual({ error: 'An unknown error occurred' });
  });
});
