import fi from 'virtual:nourdic-content/fi';
import en from 'virtual:nourdic-content/en';
import { ContentValidationError, parseContentFiles } from '../../content.schema';
import { MAX_FEATURED_PRODUCTS, resolveLocale } from './content';

const realFiles = import.meta.glob<unknown>('/src/content/**/*.json', {
  eager: true,
  import: 'default',
});

function files(): Record<string, any> {
  return structuredClone(realFiles) as Record<string, any>;
}

function issuesOf(input: Record<string, unknown>) {
  try {
    parseContentFiles(input);
  } catch (error) {
    expect(error).toBeInstanceOf(ContentValidationError);
    return (error as ContentValidationError).issues;
  }
  throw new Error('expected content validation to fail');
}

function product(slug: string, overrides: Record<string, unknown>) {
  const base = files()[`/src/content/products/birch-and-smoke.json`];
  return {
    fi: { ...base.fi, ...overrides },
    en: { ...base.en, ...overrides },
    slug,
  };
}

describe('content files in the repo', () => {
  it('pass validation', () => {
    expect(() => parseContentFiles(files())).not.toThrow();
  });

  it('are served per locale as plain data by the content plugin', () => {
    expect(fi.locale).toBe('fi');
    expect(fi.settings.nav.products).toBe('Tuotteet');
    expect(en.locale).toBe('en');
    expect(en.settings.nav.products).toBe('Products');
    expect(en).toEqual(JSON.parse(JSON.stringify(resolveLocale(parseContentFiles(files()), 'en'))));
  });
});

describe('parseContentFiles', () => {
  it('reports file, locale and field for a missing required field', () => {
    const input = files();
    delete input['/src/content/site/hero.json'].en.headline;

    expect(issuesOf(input)).toEqual([
      {
        file: 'src/content/site/hero.json',
        path: 'en > headline',
        message: 'is missing (required field)',
      },
    ]);
  });

  it('includes list indexes in the path', () => {
    const input = files();
    input['/src/content/site/facts.json'].fi.items[2].text = '   ';

    expect(issuesOf(input)).toEqual([
      expect.objectContaining({ path: 'fi > items[2] > text', message: 'must not be empty' }),
    ]);
  });

  it('puts every problem into one readable error message', () => {
    const input = files();
    input['/src/content/site/settings.json'].fi.email = 'not-an-email';
    input['/src/content/products/birch-and-smoke.json'].en.price = 'XX';

    expect(() => parseContentFiles(input)).toThrow(
      /2 problems[\s\S]*settings\.json > fi > email[\s\S]*birch-and-smoke\.json > en > price/,
    );
  });

  it('rejects unknown fields so schema and CMS config cannot drift', () => {
    const input = files();
    input['/src/content/site/hero.json'].fi.headLine = 'typo';

    expect(issuesOf(input)[0]).toMatchObject({ file: 'src/content/site/hero.json', path: 'fi' });
  });

  it('requires exactly four facts', () => {
    const input = files();
    input['/src/content/site/facts.json'].en.items.pop();

    expect(issuesOf(input)[0]).toMatchObject({ path: 'en > items', message: 'must contain exactly 4 facts' });
  });

  it('rejects drop dates it cannot parse', () => {
    const input = files();
    input['/src/content/site/drops.json'].fi.drops[0].date = '15.1.2027';

    expect(issuesOf(input)[0]).toMatchObject({ path: 'fi > drops[0] > date' });
  });

  it('rejects unknown badge keys and non-http shop links', () => {
    const input = files();
    input['/src/content/products/birch-and-smoke.json'].fi.badge = 'sale';
    input['/src/content/products/birch-and-smoke.json'].fi.shopUrl = 'shop.example.com';

    expect(issuesOf(input).map((issue) => issue.path)).toEqual(['fi > badge', 'fi > shopUrl']);
  });

  it('reports missing section files and unexpected files', () => {
    const input = files();
    delete input['/src/content/site/reviews.json'];
    input['/src/content/site/extra.json'] = {};

    expect(issuesOf(input)).toEqual([
      expect.objectContaining({ file: 'src/content/site/reviews.json', message: 'file is missing' }),
      expect.objectContaining({ file: 'src/content/site/extra.json' }),
    ]);
  });

  it('reports reviews that refer to a product that does not exist', () => {
    const input = files();
    input['/src/content/site/reviews.json'].en.items[0].product = 'missing-scent';

    expect(issuesOf(input)).toEqual([
      expect.objectContaining({ path: 'en > items[0] > product' }),
    ]);
  });

  it('treats empty optional values as absent', () => {
    const input = files();
    Object.assign(input['/src/content/products/birch-and-smoke.json'].fi, {
      badge: '',
      size: null,
      shopUrl: '',
    });

    const birch = parseContentFiles(input).products.find((p) => p.slug === 'birch-and-smoke')!;
    expect(birch.data.fi).toMatchObject({ badge: undefined, size: undefined, shopUrl: undefined });
  });

  it('allows a drops file with no drops and no fallback', () => {
    const input = files();
    input['/src/content/site/drops.json'] = { fi: {}, en: { drops: [], fallbackHeadline: '' } };

    const { drops } = parseContentFiles(input);
    expect(drops.fi).toEqual({ drops: [], fallbackHeadline: undefined, fallbackText: undefined });
  });
});

describe('resolveLocale', () => {
  it('sorts products by order and keeps only featured ones, at most six', () => {
    const input = files();
    for (let i = 0; i < 8; i++) {
      const { slug, ...data } = product(`extra-${i}`, { order: 10 - i, featured: true });
      input[`/src/content/products/${slug}.json`] = data;
    }
    input['/src/content/products/birch-and-smoke.json'].fi.order = 99;

    const { featuredProducts, products } = resolveLocale(parseContentFiles(input), 'fi');

    expect(products.map((p) => p.order)).toEqual([...products.map((p) => p.order)].sort((a, b) => a - b));
    expect(featuredProducts).toHaveLength(MAX_FEATURED_PRODUCTS);
    expect(featuredProducts.every((p) => p.featured)).toBe(true);
    expect(featuredProducts.map((p) => p.slug)).not.toContain('birch-and-smoke');
  });

  it('replaces review product slugs with the product itself', () => {
    const { reviews } = resolveLocale(parseContentFiles(files()), 'en');
    const withProduct = reviews.items.find((item) => item.product);

    expect(withProduct?.product?.slug).toBe('birch-and-smoke');
    expect(withProduct?.product?.images[0].image).toMatch(/^\/uploads\//);
    expect(reviews.items.find((item) => item.name === 'Mikko L.')?.product).toBeUndefined();
  });
});
