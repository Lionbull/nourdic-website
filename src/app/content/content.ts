// Runs at build time (scripts/vite-plugin-content.ts). The browser only
// receives the result, as `virtual:nourdic-content/<locale>`.
import type {
  Collection,
  Drops,
  Facts,
  Hero,
  Locale,
  Product,
  Reviews,
  Settings,
  SiteContent,
} from '../../content.schema';

export const MAX_FEATURED_PRODUCTS = 6;

export interface ProductEntry extends Product {
  slug: string;
}

export interface ReviewEntry extends Omit<Reviews['items'][number], 'product'> {
  product?: ProductEntry;
}

export interface LocaleContent {
  locale: Locale;
  settings: Settings;
  hero: Hero;
  facts: Facts;
  collection: Collection;
  drops: Drops;
  reviews: { backgroundImage: string; items: ReviewEntry[] };
  /** All products, sorted by `order`, then name. */
  products: ProductEntry[];
  /** Products shown on the home page: featured, sorted, at most six. */
  featuredProducts: ProductEntry[];
}

export function resolveLocale(content: SiteContent, locale: Locale): LocaleContent {
  const products = content.products
    .map(({ slug, data }) => ({ slug, ...data[locale] }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, locale));
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  const reviews = content.reviews[locale];

  return {
    locale,
    settings: content.settings[locale],
    hero: content.hero[locale],
    facts: content.facts[locale],
    collection: content.collection[locale],
    drops: content.drops[locale],
    reviews: {
      backgroundImage: reviews.backgroundImage,
      items: reviews.items.map(({ product, ...review }) => ({
        ...review,
        product: product ? bySlug.get(product) : undefined,
      })),
    },
    products,
    featuredProducts: products
      .filter((product) => product.featured)
      .slice(0, MAX_FEATURED_PRODUCTS),
  };
}