import React from 'react';
import { render, screen } from '@testing-library/react';
import AddressFormPage from '~/routes/($locale).account.address-form';
import * as AddressFormRoute from '~/routes/($locale).account.address-form';

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();
const mockUseNavigate = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
  useNavigate: () => mockUseNavigate(),
}));

jest.mock('~/components/Profile/Common/Breadcrumbs', () => ({
  __esModule: true,
  default: ({ title, data }: { title?: string; data?: { label: string; href: string }[] }) => (
    <nav data-testid="profile-breadcrumbs">
      {title && <h1>{title}</h1>}
      {data?.map((item, i) => (
        <a key={i} href={item.href}>{item.label}</a>
      ))}
    </nav>
  ),
}));

jest.mock('~/components/Profile/Account/NewAccountForm', () => ({
  __esModule: true,
  default: function MockNewAccountForm() {
    const loaderData = mockUseLoaderData();
    return (
      <div data-testid="new-account-form">
        <span data-testid="address-detail">{loaderData?.addressDetail ? 'edit' : 'add'}</span>
      </div>
    );
  },
}));

describe('Address Form route page', () => {
  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({ addressDetail: null });
    mockUseFetcher.mockReturnValue({ Form: () => <form />, state: 'idle', data: null });
  });

  it('renders page with breadcrumbs and form', () => {
    render(<AddressFormPage />);
    expect(screen.getByTestId('profile-breadcrumbs')).toBeInTheDocument();
    expect(screen.getByTestId('new-account-form')).toBeInTheDocument();
  });

  it('passes add mode when no addressDetail', () => {
    mockUseLoaderData.mockReturnValue({ addressDetail: null });
    render(<AddressFormPage />);
    expect(screen.getByTestId('address-detail')).toHaveTextContent('add');
  });

  it('passes edit mode when addressDetail exists', () => {
    mockUseLoaderData.mockReturnValue({
      addressDetail: { id: 'gid://shopify/MailingAddress/1', firstName: 'John', isDefault: false },
    });
    render(<AddressFormPage />);
    expect(screen.getByTestId('address-detail')).toHaveTextContent('edit');
  });
});

const createRequest = (url: string, init?: { method?: string; body?: FormData }) => ({
  url,
  method: init?.method || 'GET',
  formData: () => Promise.resolve(init?.body || new FormData()),
});

describe('Address Form loader', () => {
  it('returns addresses and defaultAddress when no id in URL', async () => {
    const loader = AddressFormRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      request: createRequest('https://test/account/address-form'),
      context: { customerAccount: {} },
    });
    expect(result).toEqual({ addresses: [], defaultAddress: null });
  });

  it('returns addressDetail when id in URL and address found', async () => {
    const loader = AddressFormRoute.loader as (args: any) => Promise<any>;
    const addressId = 'gid://shopify/MailingAddress/1';
    const node = {
      id: addressId,
      firstName: 'John',
      lastName: 'Doe',
      address1: '123 Main St',
      city: 'Berlin',
      territoryCode: 'DE',
      zoneCode: 'Berlin',
      zip: '10115',
      phoneNumber: '+49123456789',
    };
    const result = await loader({
      request: createRequest(`https://test/account/address-form?id=${addressId}`),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                addresses: { edges: [{ node }] },
                defaultAddress: { id: addressId },
              },
            },
          }),
        },
      },
    });
    expect(result.addressDetail).toEqual({ ...node, isDefault: true });
    expect(result.success).toBe(true);
  });

  it('returns addressDetail with isDefault false when not default', async () => {
    const loader = AddressFormRoute.loader as (args: any) => Promise<any>;
    const addressId = 'gid://shopify/MailingAddress/1';
    const defaultId = 'gid://shopify/MailingAddress/2';
    const node = {
      id: addressId,
      firstName: 'John',
      lastName: 'Doe',
      address1: '123 Main St',
      city: 'Berlin',
      territoryCode: 'DE',
      zoneCode: 'Berlin',
      zip: '10115',
      phoneNumber: null,
    };
    const result = await loader({
      request: createRequest(`https://test/account/address-form?id=${addressId}`),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                addresses: { edges: [{ node }] },
                defaultAddress: { id: defaultId },
              },
            },
          }),
        },
      },
    });
    expect(result.addressDetail).toEqual({ ...node, isDefault: false });
  });

  it('returns addressDetail null when address not in edges', async () => {
    const loader = AddressFormRoute.loader as (args: any) => Promise<any>;
    const result = await loader({
      request: createRequest('https://test/account/address-form?id=gid://shopify/MailingAddress/99'),
      context: {
        customerAccount: {
          query: jest.fn().mockResolvedValue({
            data: {
              customer: {
                addresses: { edges: [] },
                defaultAddress: { id: null },
              },
            },
          }),
        },
      },
    });
    expect(result.addressDetail).toBeNull();
    expect(result.success).toBe(true);
  });

});

describe('Address Form action', () => {
  it('returns success when create succeeds', async () => {
    const action = AddressFormRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('firstName', 'John');
    formData.set('lastName', 'Doe');
    formData.set('address1', '123 Main St');
    formData.set('city', 'Berlin');
    formData.set('territoryCode', 'DE');
    formData.set('zoneCode', 'Berlin');
    formData.set('zip', '10115');
    const result = await action({
      request: createRequest('https://test/account/address-form', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressCreate: { userErrors: [] },
              customerAddressUpdate: null,
            },
            errors: null,
          }),
        },
      },
    });
    expect(result).toEqual({ success: true });
  });

  it('returns success when update succeeds', async () => {
    const action = AddressFormRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/1');
    formData.set('firstName', 'Jane');
    formData.set('lastName', 'Doe');
    formData.set('address1', '456 New St');
    formData.set('city', 'Munich');
    formData.set('territoryCode', 'DE');
    formData.set('zoneCode', 'Bavaria');
    formData.set('zip', '80331');
    const result = await action({
      request: createRequest('https://test/account/address-form?id=gid://shopify/MailingAddress/1', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressCreate: null,
              customerAddressUpdate: { userErrors: [] },
            },
            errors: null,
          }),
        },
      },
    });
    expect(result).toEqual({ success: true });
  });

  it('uses addressId from form when both form and URL have id', async () => {
    const mutate = jest.fn().mockResolvedValue({
      data: { customerAddressUpdate: { userErrors: [] }, customerAddressCreate: null },
      errors: null,
    });
    const action = AddressFormRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('addressId', 'gid://shopify/MailingAddress/from-form');
    formData.set('firstName', 'J');
    formData.set('lastName', 'D');
    formData.set('address1', '1 St');
    formData.set('city', 'C');
    formData.set('territoryCode', 'DE');
    formData.set('zoneCode', 'Z');
    formData.set('zip', '1');
    await action({
      request: createRequest('https://test/account/address-form?id=from-url', { method: 'POST', body: formData }),
      context: { customerAccount: { mutate } },
    });
    expect(mutate).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        variables: expect.objectContaining({ addressId: 'gid://shopify/MailingAddress/from-form' }),
      }),
    );
  });

  it('returns error and userErrors when mutation has userErrors', async () => {
    const action = AddressFormRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('firstName', 'John');
    formData.set('lastName', 'Doe');
    formData.set('address1', '123 Main St');
    formData.set('city', 'Berlin');
    formData.set('territoryCode', 'DE');
    formData.set('zoneCode', 'Berlin');
    formData.set('zip', '10115');
    const result = await action({
      request: createRequest('https://test/account/address-form', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: {
              customerAddressCreate: {
                userErrors: [
                  { field: ['address1'], message: 'Address is invalid' },
                  { field: ['zip'], message: 'Zip is invalid' },
                ],
              },
              customerAddressUpdate: null,
            },
            errors: null,
          }),
        },
      },
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('Address is invalid');
    expect(result.userErrors).toHaveLength(2);
  });

  it('returns error when mutation returns graphql errors', async () => {
    const action = AddressFormRoute.action as (args: any) => Promise<any>;
    const formData = new FormData();
    formData.set('firstName', 'John');
    formData.set('lastName', 'Doe');
    formData.set('address1', '123 Main St');
    formData.set('city', 'Berlin');
    formData.set('territoryCode', 'DE');
    formData.set('zoneCode', 'Berlin');
    formData.set('zip', '10115');
    const result = await action({
      request: createRequest('https://test/account/address-form', { method: 'POST', body: formData }),
      context: {
        customerAccount: {
          mutate: jest.fn().mockResolvedValue({
            data: null,
            errors: [{ message: 'Network error' }],
          }),
        },
      },
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('Network error');
  });
});
