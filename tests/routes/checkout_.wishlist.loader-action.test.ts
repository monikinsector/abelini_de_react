/**
 * Tests for checkout_.wishlist route loader and action (sync wishlist to Shopify on login).
 */
import * as WishlistRoute from '~/routes/($locale).checkout_.wishlist';

if (typeof (globalThis as any).Response === 'undefined') {
  (globalThis as any).Response = class Response {
    body: string;
    status: number;
    headers: Record<string, string>;
    constructor(body?: string, init?: { status?: number; headers?: Record<string, string> }) {
      this.body = body ?? '';
      this.status = init?.status ?? 200;
      this.headers = init?.headers ?? {};
    }
    async json() {
      return JSON.parse(this.body);
    }
  };
}

function createRequest(_url: string, options: { method?: string; body?: string | FormData; headers?: Record<string, string> } = {}) {
  const { method = 'GET', body, headers = {} } = options;
  return {
    method,
    json: () =>
      body === undefined
        ? Promise.reject(new Error('no body'))
        : typeof body === 'string'
          ? Promise.resolve(JSON.parse(body))
          : Promise.reject(new Error('body is FormData')),
    formData: () =>
      body instanceof FormData ? Promise.resolve(body) : Promise.reject(new Error('body is not FormData')),
    headers: new Map(Object.entries(headers)),
  } as unknown as Request;
}

const mockWishlistData = [
  {
    variant_id: 'gid://shopify/ProductVariant/123',
    quantity: 1,
    properties: [{ key: '_Product Title', value: 'Test' }],
  },
];

function createContext(overrides: {
  isLoggedIn?: boolean;
  queryResult?: { data?: { customer?: { id?: string; metafield?: { value: string } } }; errors?: { message: string }[] };
  mutate?: jest.Mock;
} = {}) {
  const {
    isLoggedIn = false,
    queryResult = { data: { customer: { id: 'gid://shopify/Customer/1', metafield: { value: '[]' } } }, errors: undefined },
    mutate = jest.fn().mockResolvedValue(undefined),
  } = overrides;
  return {
    customerAccount: {
      isLoggedIn: jest.fn().mockResolvedValue(isLoggedIn),
      query: jest.fn().mockResolvedValue(queryResult),
      mutate,
    },
  };
}

describe('checkout_.wishlist loader', () => {
  it('returns isLoggedIn false and empty wishlist when user is not logged in', async () => {
    const context = createContext({ isLoggedIn: false });
    const result = await WishlistRoute.loader({ context } as any);
    expect(result).toEqual({ isLoggedIn: false, wishlist: [] });
    expect(context.customerAccount.query).not.toHaveBeenCalled();
  });

  it('returns wishlist and isLoggedIn true when user is logged in and query succeeds', async () => {
    const context = createContext({
      isLoggedIn: true,
      queryResult: {
        data: {
          customer: {
            id: 'gid://shopify/Customer/1',
            metafield: { value: JSON.stringify(mockWishlistData) },
          },
        },
      },
    });
    const result = await WishlistRoute.loader({ context } as any);
    expect(result).toEqual({ wishlist: mockWishlistData, isLoggedIn: true });
    expect(context.customerAccount.query).toHaveBeenCalled();
  });

  it('returns error when user is logged in but query returns errors', async () => {
    const context = createContext({
      isLoggedIn: true,
      queryResult: { data: undefined, errors: [{ message: 'GraphQL error' }] },
    });
    const result = await WishlistRoute.loader({ context } as any);
    expect(result).toEqual({ error: 'GraphQL error' });
  });
});

describe('checkout_.wishlist action', () => {
  it('returns 405 for non-POST/DELETE methods', async () => {
    const context = createContext();
    const request = createRequest('https://test', { method: 'GET' });
    const result = await WishlistRoute.action({ request, context } as any);
    expect(result).toEqual({ error: 'Method not allowed', status: 405 });
  });

  it('handleAdd: merges localStorage wishlist with Shopify and returns success', async () => {
    const existingWishlist = [{ variant_id: 'gid://shopify/ProductVariant/1', quantity: 1, properties: [] }];
    const context = createContext({
      isLoggedIn: true,
      queryResult: {
        data: {
          customer: {
            id: 'gid://shopify/Customer/1',
            metafield: { value: JSON.stringify(existingWishlist) },
          },
        },
      },
    });
    const newItem = { variant_id: 'gid://shopify/ProductVariant/2', quantity: 1, properties: [] };
    const body = JSON.stringify(JSON.stringify([newItem]));
    const request = createRequest('https://test', {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'application/json' },
    });
    const result = await WishlistRoute.action({ request, context } as any);
    expect(result).toEqual({ success: true });
    expect(context.customerAccount.mutate).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        variables: {
          metafields: expect.arrayContaining([
            expect.objectContaining({
              namespace: 'custom',
              key: 'wishlist',
              ownerId: 'gid://shopify/Customer/1',
              type: 'multi_line_text_field',
              value: expect.any(String),
            }),
          ]),
        },
      }),
    );
    const savedValue = JSON.parse(context.customerAccount.mutate.mock.calls[0][1].variables.metafields[0].value);
    expect(savedValue).toHaveLength(2);
    expect(savedValue.map((i: any) => i.variant_id)).toContain('gid://shopify/ProductVariant/1');
    expect(savedValue.map((i: any) => i.variant_id)).toContain('gid://shopify/ProductVariant/2');
  });

  it('handleAdd: returns success false on parse error', async () => {
    const context = createContext({
      queryResult: {
        data: {
          customer: {
            id: 'gid://shopify/Customer/1',
            metafield: { value: '[]' },
          },
        },
      },
    });
    const request = createRequest('https://test', {
      method: 'POST',
      body: 'not valid json',
      headers: { 'Content-Type': 'application/json' },
    });
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const result = await WishlistRoute.action({ request, context } as any);
    expect(result).toEqual({ success: false });
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('handleDelete: removes item and returns 200 with success true', async () => {
    const wishlistWithItem = [
      { variant_id: 'gid://shopify/ProductVariant/123', quantity: 1, properties: [] },
    ];
    const context = createContext({
      queryResult: {
        data: {
          customer: {
            id: 'gid://shopify/Customer/1',
            metafield: { value: JSON.stringify(wishlistWithItem) },
          },
        },
      },
    });
    const formData = new FormData();
    formData.set('id', 'gid://shopify/ProductVariant/123');
    const request = createRequest('https://test', { method: 'DELETE', body: formData });
    const result = await WishlistRoute.action({ request, context } as any);
    expect(result).toBeInstanceOf(Response);
    const res = result as Response;
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ success: true });
    expect(context.customerAccount.mutate).toHaveBeenCalled();
    const savedValue = JSON.parse(context.customerAccount.mutate.mock.calls[0][1].variables.metafields[0].value);
    expect(savedValue).toHaveLength(0);
  });
});
