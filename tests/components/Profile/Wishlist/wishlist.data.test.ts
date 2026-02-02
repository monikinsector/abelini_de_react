import { calculatePrice } from '~/components/Profile/Wishlist/wishlist.data';

const mockFetch = jest.fn();

describe('wishlist.data', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    global.fetch = mockFetch;
  });

  describe('calculatePrice', () => {
    it('returns success with data when fetch succeeds', async () => {
      const mockPriceData = { product: { price: 99.99 } };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockPriceData),
      });

      const result = await calculatePrice('{"some":"param"}');

      expect(result).toEqual({ success: true, data: mockPriceData });
      expect(mockFetch).toHaveBeenCalledWith(
        'https://erp.abelini.com/shopify/api/new_calculate_price.php',
        expect.objectContaining({
          method: 'POST',
          body: '{"some":"param"}',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: expect.stringContaining('Bearer '),
          }),
        })
      );
    });

    it('returns success false and error when JSON.parse throws', async () => {
      const result = await calculatePrice('invalid json {{{');

      expect(result.success).toBe(false);
      expect((result as { error: unknown }).error).toBeDefined();
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('returns success false and error when fetch throws', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await calculatePrice('{}');

      expect(result.success).toBe(false);
      expect((result as { error: unknown }).error).toEqual(new Error('Network error'));
    });

    it('returns success false when response.json() throws', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      const result = await calculatePrice('{}');

      expect(result.success).toBe(false);
      expect((result as { error: unknown }).error).toEqual(new Error('Invalid JSON'));
    });
  });
});
