import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NewAccountForm from '~/components/Profile/Account/NewAccountForm';

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();
const mockUseNavigate = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
  useNavigate: () => mockUseNavigate(),
}));

jest.mock('~/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}));

describe('NewAccountForm', () => {
  const defaultFetcher = {
    Form: ({ children, method, action, className }: any) => (
      <form data-testid="address-form" method={method} action={action} className={className}>
        {children}
      </form>
    ),
    state: 'idle' as const,
    data: null as any,
  };

  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({ addressDetail: null });
    mockUseFetcher.mockReturnValue({ ...defaultFetcher });
    mockUseNavigate.mockImplementation(() => jest.fn());
  });

  it('renders Add Address heading when no addressDetail', () => {
    render(<NewAccountForm />);
    expect(screen.getByText('Add Address')).toBeInTheDocument();
  });

  it('renders form with correct action and method', () => {
    render(<NewAccountForm />);
    const form = screen.getByTestId('address-form');
    expect(form).toHaveAttribute('action', '/account/address-form');
    expect(form).toHaveAttribute('method', 'post');
  });

  it('does not render hidden addressId when add mode', () => {
    mockUseLoaderData.mockReturnValue({ addressDetail: null });
    render(<NewAccountForm />);
    expect(screen.queryByDisplayValue(/gid:\/\//)).not.toBeInTheDocument();
  });

  it('renders hidden addressId when edit mode', () => {
    mockUseLoaderData.mockReturnValue({
      addressDetail: {
        id: 'gid://shopify/MailingAddress/1',
        firstName: 'John',
        lastName: 'Doe',
        isDefault: false,
      },
    });
    render(<NewAccountForm />);
    const hidden = screen.getByDisplayValue('gid://shopify/MailingAddress/1');
    expect(hidden).toHaveAttribute('name', 'addressId');
    expect(hidden).toHaveAttribute('type', 'hidden');
  });

  it('renders form fields from address data', () => {
    const adddressFormInputData = require('~/components/Profile/Account/Data/address.data').adddressFormInputData;
    render(<NewAccountForm />);
    expect(screen.getByLabelText(/First Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Address Line 1/)).toBeInTheDocument();
    expect(screen.getByLabelText(/City/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Country/)).toBeInTheDocument();
    expect(screen.getByLabelText(/State/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Zip/)).toBeInTheDocument();
  });

  it('prefills fields when addressDetail exists', () => {
    mockUseLoaderData.mockReturnValue({
      addressDetail: {
        id: 'gid://shopify/MailingAddress/1',
        firstName: 'John',
        lastName: 'Doe',
        address1: '123 Main St',
        city: 'Berlin',
        territoryCode: 'DE',
        zoneCode: 'Baden-Württemberg',
        zip: '10115',
        phoneNumber: '+49123456789',
        isDefault: true,
      },
    });
    render(<NewAccountForm />);
    expect(screen.getByDisplayValue('John')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123 Main St')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Berlin')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10115')).toBeInTheDocument();
  });

  it('shows Set as Default Address checkbox checked when addressDetail.isDefault', () => {
    mockUseLoaderData.mockReturnValue({
      addressDetail: { id: 'gid://1', isDefault: true },
    });
    render(<NewAccountForm />);
    const checkbox = screen.getByRole('checkbox', { name: /Set as Default Address/ });
    expect(checkbox).toBeChecked();
  });

  it('shows single error message when actionData has error', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: { success: false, error: 'Invalid address' },
    });
    render(<NewAccountForm />);
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid address');
  });

  it('shows multiple userErrors as list', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: {
        success: false,
        userErrors: [
          { message: 'First name is required' },
          { message: 'Address is invalid' },
        ],
      },
    });
    render(<NewAccountForm />);
    expect(screen.getByText('First name is required')).toBeInTheDocument();
    expect(screen.getByText('Address is invalid')).toBeInTheDocument();
  });

  it('navigates to address-list when submit succeeds', async () => {
    const navigate = jest.fn();
    mockUseNavigate.mockReturnValue(navigate);
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: { success: true },
    });
    render(<NewAccountForm />);
    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/account/address-list');
    });
  });

  it('renders Back link to address-list', () => {
    render(<NewAccountForm />);
    const backLink = screen.getByRole('link', { name: 'Back' });
    expect(backLink).toHaveAttribute('href', '/account/address-list');
  });

  it('renders Continue submit button', () => {
    render(<NewAccountForm />);
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
  });

  it('shows Saving... and disables button when submitting', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      state: 'submitting',
    });
    render(<NewAccountForm />);
    const btn = screen.getByRole('button', { name: 'Saving...' });
    expect(btn).toBeDisabled();
  });

  it('maps phone field to phoneNumber', () => {
    render(<NewAccountForm />);
    const phoneInput = screen.getByLabelText(/Phone/);
    expect(phoneInput).toHaveAttribute('name', 'phoneNumber');
  });

  it('maps country field to territoryCode', () => {
    render(<NewAccountForm />);
    const countrySelect = screen.getByLabelText(/Country/);
    expect(countrySelect).toHaveAttribute('name', 'territoryCode');
  });

  it('shows single error when hasError and only error message (no userErrors list)', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: { success: false, error: 'Server error', userErrors: [] },
    });
    render(<NewAccountForm />);
    expect(screen.getByRole('alert')).toHaveTextContent('Server error');
  });

  it('syncs zoneCode with state select value on change', () => {
    render(<NewAccountForm />);
    const stateSelect = screen.getByLabelText(/State/) as HTMLSelectElement;
    const zoneCodeInput = document.getElementById('zoneCode') as HTMLInputElement;
    expect(stateSelect).toBeInTheDocument();
    expect(zoneCodeInput).toBeInTheDocument();
    fireEvent.change(stateSelect, { target: { value: 'Baden-Württemberg' } });
    expect(zoneCodeInput.value).toBe('Baden-Württemberg');
  });
});
