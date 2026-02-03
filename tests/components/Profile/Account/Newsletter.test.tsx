import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NewsletterSubs from '~/components/Profile/Account/Newsletter';

const mockUseLoaderData = jest.fn();
const mockUseFetcher = jest.fn();

jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }: any) => <a href={to} {...props}>{children}</a>,
  useLoaderData: () => mockUseLoaderData(),
  useFetcher: () => mockUseFetcher(),
}));

describe('NewsletterSubs', () => {
  const defaultFetcher = {
    Form: ({ children, method, action, className }: any) => (
      <form data-testid="newsletter-form" method={method} action={action} className={className}>
        {children}
      </form>
    ),
    state: 'idle' as const,
    data: null as any,
  };

  beforeEach(() => {
    mockUseLoaderData.mockReturnValue({ marketingState: undefined });
    mockUseFetcher.mockReturnValue({ ...defaultFetcher });
  });

  it('renders Subscribe heading', () => {
    render(<NewsletterSubs />);
    expect(screen.getByText('Subscribe')).toBeInTheDocument();
  });

  it('renders form with correct action and method', () => {
    render(<NewsletterSubs />);
    const form = screen.getByTestId('newsletter-form');
    expect(form).toHaveAttribute('action', '/account/newsletter');
    expect(form).toHaveAttribute('method', 'post');
  });

  it('renders Yes and No radio options', () => {
    render(<NewsletterSubs />);
    expect(screen.getByRole('radio', { name: /Yes/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /No/i })).toBeInTheDocument();
  });

  it('checks Yes when marketingState is SUBSCRIBED', () => {
    mockUseLoaderData.mockReturnValue({ marketingState: 'SUBSCRIBED' });
    render(<NewsletterSubs />);
    expect(screen.getByRole('radio', { name: /Yes/i })).toBeChecked();
    expect(screen.getByRole('radio', { name: /No/i })).not.toBeChecked();
  });

  it('checks No when marketingState is UNSUBSCRIBED', () => {
    mockUseLoaderData.mockReturnValue({ marketingState: 'UNSUBSCRIBED' });
    render(<NewsletterSubs />);
    expect(screen.getByRole('radio', { name: /No/i })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Yes/i })).not.toBeChecked();
  });

  it('renders Back link to account', () => {
    render(<NewsletterSubs />);
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/account');
  });

  it('renders Continue submit button', () => {
    render(<NewsletterSubs />);
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
  });

  it('shows Saving... and disables button when submitting', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      state: 'submitting',
    });
    render(<NewsletterSubs />);
    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled();
  });

  it('shows toast message when fetcher.data has success and message', async () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: {
        success: true,
        message: 'You have successfully subscribed to our newsletter!',
      },
    });
    render(<NewsletterSubs />);
    await waitFor(() => {
      expect(screen.getByText('You have successfully subscribed to our newsletter!')).toBeInTheDocument();
    });
    expect(screen.getByText('You have successfully subscribed to our newsletter!')).toHaveClass('toast-success');
  });

  it('does not show toast when fetcher.data has no success', () => {
    mockUseFetcher.mockReturnValue({
      ...defaultFetcher,
      data: { success: false },
    });
    render(<NewsletterSubs />);
    expect(screen.queryByText('You have successfully subscribed to our newsletter!')).not.toBeInTheDocument();
  });

  it('Yes radio has value true and name subscribe', () => {
    render(<NewsletterSubs />);
    const yesRadio = screen.getByRole('radio', { name: /Yes/i });
    expect(yesRadio).toHaveAttribute('value', 'true');
    expect(yesRadio).toHaveAttribute('name', 'subscribe');
  });

  it('No radio has value false and name subscribe', () => {
    render(<NewsletterSubs />);
    const noRadio = screen.getByRole('radio', { name: /No/i });
    expect(noRadio).toHaveAttribute('value', 'false');
    expect(noRadio).toHaveAttribute('name', 'subscribe');
  });
});
