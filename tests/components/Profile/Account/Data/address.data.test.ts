import { adddressFormInputData } from '~/components/Profile/Account/Data/address.data';

describe('address.data', () => {
  it('exports adddressFormInputData array', () => {
    expect(Array.isArray(adddressFormInputData)).toBe(true);
    expect(adddressFormInputData.length).toBeGreaterThan(0);
  });

  it('each item has label, name, type, required, colSpan', () => {
    adddressFormInputData.forEach((item, index) => {
      expect(item).toHaveProperty('label');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('type');
      expect(item).toHaveProperty('required');
      expect(item).toHaveProperty('colSpan');
      expect(typeof item.label).toBe('string');
      expect(typeof item.name).toBe('string');
      expect(['text', 'select']).toContain(item.type);
      expect(typeof item.required).toBe('boolean');
      expect([1, 2]).toContain(item.colSpan);
    });
  });

  it('includes required fields: firstName, lastName, address1, city, state, zip, country', () => {
    const names = adddressFormInputData.map((i) => i.name);
    expect(names).toContain('firstName');
    expect(names).toContain('lastName');
    expect(names).toContain('address1');
    expect(names).toContain('city');
    expect(names).toContain('state');
    expect(names).toContain('zip');
    expect(names).toContain('country');
    const required = adddressFormInputData.filter((i) => i.required);
    expect(required.map((i) => i.name)).toContain('firstName');
    expect(required.map((i) => i.name)).toContain('lastName');
    expect(required.map((i) => i.name)).toContain('address1');
    expect(required.map((i) => i.name)).toContain('city');
    expect(required.map((i) => i.name)).toContain('state');
    expect(required.map((i) => i.name)).toContain('zip');
    expect(required.map((i) => i.name)).toContain('country');
  });

  it('select fields have options array', () => {
    const selectFields = adddressFormInputData.filter((i) => i.type === 'select');
    selectFields.forEach((item) => {
      expect(item).toHaveProperty('options');
      expect(Array.isArray((item as any).options)).toBe(true);
      (item as any).options.forEach((opt: { label: string; value: string }) => {
        expect(opt).toHaveProperty('label');
        expect(opt).toHaveProperty('value');
      });
    });
  });
});
