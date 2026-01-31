import { render, screen, cleanup, waitFor, act } from '@testing-library/react';
import { Footer } from '~/components/Layout/Footer';
import React from 'react';

// Mock Suspense and Await to make them synchronous for testing
jest.mock('react', () => {
  const React = jest.requireActual('react');
  return {
    ...React,
    Suspense: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

jest.mock('react-router', () => {
  const React = require('react');
  return {
    Link: ({ to, children, className, ...props }: any) => (
      React.createElement('a', { href: to, className, ...props }, children)
    ),
    Await: ({ resolve, children }: { resolve: Promise<any>; children: (data: any) => React.ReactNode }) => {
      return <>{children(null)}</>;
    },
  };
});

let mockFetcherData: any = null;

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useFetcher: jest.fn(() => ({
      state: 'idle',
      data: mockFetcherData,
      // This forwardRef fixes the "Warning: Function components cannot be given refs"
      Form: React.forwardRef(({ children, ...props }: any, ref: any) => (
        <form ref={ref} {...props}>{children}</form>
      )),
      submit: jest.fn(),
      load: jest.fn(),
    })),
  };
});

// MOCK ANALYTICS LIB
jest.mock('~/lib/analytics', () => ({
  generateEventId: jest.fn(() => 'test-event-id-123'),
}));

jest.mock('~/components/Layout/Data/layout.data', () => ({
  FOOTER_SECTIONS: [],
  CUSTOMER_SERVICE_LINKS: [],
  SOCIAL_MEDIA_LINKS: [],
  FOOTER_LINKS: [],
}));

describe('Footer – Newsletter analytics (dataLayer)', () => {
  const footerPromise = Promise.resolve(null);

  beforeEach(() => {
    // Reset the data and the dataLayer
    mockFetcherData = null;
    (globalThis as any).dataLayer = [];
    jest.clearAllMocks();
  });

  afterEach(cleanup);

  it('pushes subscribe event to dataLayer when newsletter subscription succeeds', async () => {
    const dl: any[] = [];
    (globalThis as any).dataLayer = dl;

    // 2. Setup success data
    mockFetcherData = {
      success: true,
      email: 'test@example.com',
      sha256_email: 'hashed-email-string',
    };

    // 3. Render with a unique key to force a clean ref attachment
    await act(async () => {
      render(<Footer key="success-final" footer={Promise.resolve(null)} />);
    });

    // 4. Check for the success message in DOM first (confirms logic reached)
    expect(screen.getByText(/submitted successfully/i)).toBeInTheDocument();

    // 5. Wait for the analytics push
    await waitFor(() => {
      expect(dl.length).toBe(1);
    }, { timeout: 2000 });

    expect(dl[0].event).toBe('subscribe');
  });

  it('does NOT push to dataLayer when subscription fails', async () => {
    // 1. Setup Failure Data
    mockFetcherData = {
      success: false,
      message: 'Error',
    };

    // 2. Render
    render(<Footer footer={footerPromise} />);

    // 3. Wait a moment to ensure nothing happened
    await new Promise((r) => setTimeout(r, 20));
    
    const dataLayer = (globalThis as any).dataLayer;
    expect(dataLayer.length).toBe(0);
  });
});