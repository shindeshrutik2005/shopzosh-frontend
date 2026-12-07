import { buildHomeSections } from './homePage';

describe('buildHomeSections', () => {
  it('preserves independent homepage sections, including intentional product repeats', () => {
    const products = [
      { id: 153, category: 'mens_shirts', numRatings: 3, createdAt: '2026-01-01' },
      { id: 154, category: 'mens_kurta', numRatings: 0, createdAt: '2026-01-02' },
    ];

    const sections = buildHomeSections(products);
    const sectionByName = Object.fromEntries(
      sections.map((section) => [section.sectionName, section.products]),
    );

    expect(sections.map((section) => section.sectionName)).toEqual([
      'Available Products',
      "Men's Collection",
      'Most Rated',
      'New Arrivals',
      "Women's Jackets",
      "Women's Sarees",
      "Women's Kurtas",
      "Women's Sweatshirts",
    ]);
    expect(sectionByName['Available Products'].map((product) => product.id)).toEqual([153, 154]);
    expect(sectionByName["Men's Collection"].map((product) => product.id)).toEqual([153, 154]);
    expect(sectionByName['Most Rated'].map((product) => product.id)).toEqual([153, 154]);
    expect(sectionByName['New Arrivals'].map((product) => product.id)).toEqual([154, 153]);
    expect(sectionByName["Women's Jackets"]).toEqual([]);
    expect(buildHomeSections([])).toHaveLength(8);
    expect(buildHomeSections([]).every((section) => section.products.length === 0)).toBe(true);
  });

  it("does not place men's kurtas in the women's kurtas section", () => {
    const products = [
      { id: 153, category: 'mens_kurta' },
      { id: 154, category: 'womens_kurtas' },
    ];

    const womensKurtas = buildHomeSections(products)
      .find((section) => section.sectionName === "Women's Kurtas");

    expect(womensKurtas.products.map((product) => product.id)).toEqual([154]);
  });
});
