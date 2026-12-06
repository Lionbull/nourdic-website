// Mirrors public/admin/config.yml. Change both together.
import { z } from 'zod';
import { parseDropDate } from './app/content/dates';

export const LOCALES = ['fi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fi';

export const BADGES = ['bestseller', 'limited', 'new'] as const;
export type Badge = (typeof BADGES)[number];

// ---------------------------------------------------------------- Field types

const emptyToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value;

const text = z.string().trim().min(1, 'must not be empty');

const optionalText = z.preprocess(emptyToUndefined, text.optional());

const imagePath = z
  .string()
  .trim()
  .regex(/^\/\S+$/, 'must be an image path starting with "/", e.g. /uploads/photo.webp');

const optionalImagePath = z.preprocess(emptyToUndefined, imagePath.optional());

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

const externalUrl = z
  .string()
  .trim()
  .refine(isHttpUrl, 'must be a full URL starting with https://');

const optionalExternalUrl = z.preprocess(emptyToUndefined, externalUrl.optional());

/** A full URL, a path on this site ("/en/") or an anchor ("#products"). */
const link = z
  .string()
  .trim()
  .refine(
    (value) => isHttpUrl(value) || /^\/\S*$/.test(value) || /^#\S+$/.test(value),
    'must be a full URL (https://…), a path starting with "/" or an anchor starting with "#"',
  );

const optionalLink = z.preprocess(emptyToUndefined, link.optional());

const dropDate = z
  .string()
  .trim()
  .refine(
    (value) => parseDropDate(value) !== null,
    'must be a date and time like 2027-01-15T18:00:00 (Finnish time) or 2027-01-15T18:00:00+02:00',
  );

const optionalNumber = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

function localized<T extends z.ZodType>(schema: T) {
  return z.strictObject({ fi: schema, en: schema });
}

// ---------------------------------------------------------------- Products

export const productSchema = z.strictObject({
  name: text,
  description: text,
  price: z.number().min(0),
  size: optionalNumber(z.int().positive()),
  badge: z.preprocess(emptyToUndefined, z.enum(BADGES).optional()),
  images: z
    .array(z.strictObject({ image: imagePath, alt: text }))
    .min(1, 'needs at least one photo'),
  shopUrl: optionalExternalUrl,
  featured: z.boolean(),
  order: z.int(),
  notes: z.preprocess(
    emptyToUndefined,
    z
      .strictObject({
        top: z.preprocess(emptyToUndefined, z.array(text).optional()),
        heart: z.preprocess(emptyToUndefined, z.array(text).optional()),
        base: z.preprocess(emptyToUndefined, z.array(text).optional()),
      })
      .optional(),
  ),
});

// ---------------------------------------------------------------- Site sections

export const settingsSchema = z.strictObject({
  siteTitle: text,
  metaDescription: text,
  ogImage: optionalImagePath,
  brandSentence: text,
  nav: z.strictObject({
    products: text,
    drop: text,
    reviews: text,
    contact: text,
  }),
  email: z.email('must be a valid email address'),
  phone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^\+?[0-9][0-9 ()-]{4,}$/, 'must be a phone number like +358 40 123 4567')
      .optional(),
  ),
  city: optionalText,
  social: z.preprocess(
    emptyToUndefined,
    z.array(z.strictObject({ platform: text, url: externalUrl })).optional(),
  ),
  privacyUrl: optionalLink,
});

export const heroSchema = z.strictObject({
  image: imagePath,
  imageAlt: text,
  headline: text,
  subline: text,
  buttonLabel: text,
});

export const factsSchema = z.strictObject({
  items: z
    .array(z.strictObject({ text, image: imagePath, imageAlt: text }))
    .length(4, 'must contain exactly 4 facts'),
});

export const collectionSchema = z.strictObject({
  heading: text,
  intro: text,
  moreLabel: text,
  moreUrl: optionalLink,
});

export const dropSchema = z.strictObject({
  date: dropDate,
  label: text,
  headline: text,
  description: text,
  buttonLabel: optionalText,
  buttonUrl: optionalLink,
});

export const dropsSchema = z.strictObject({
  drops: z.preprocess((value) => value ?? [], z.array(dropSchema)),
  fallbackHeadline: optionalText,
  fallbackText: optionalText,
});

export const reviewsSchema = z.strictObject({
  backgroundImage: imagePath,
  items: z
    .array(
      z.strictObject({
        quote: text,
        name: text,
        detail: optionalText,
        product: optionalText,
      }),
    )
    .min(1, 'needs at least one review'),
});

export type Product = z.output<typeof productSchema>;
export type Settings = z.output<typeof settingsSchema>;
export type Hero = z.output<typeof heroSchema>;
export type Facts = z.output<typeof factsSchema>;
export type Collection = z.output<typeof collectionSchema>;
export type Drop = z.output<typeof dropSchema>;
export type Drops = z.output<typeof dropsSchema>;
export type Reviews = z.output<typeof reviewsSchema>;

export type Localized<T> = Record<Locale, T>;

export interface SiteContent {
  settings: Localized<Settings>;
  hero: Localized<Hero>;
  facts: Localized<Facts>;
  collection: Localized<Collection>;
  drops: Localized<Drops>;
  reviews: Localized<Reviews>;
  products: { slug: string; data: Localized<Product> }[];
}

// ---------------------------------------------------------------- Parsing

export const CONTENT_DIR = 'src/content';

const SITE_FILES = {
  settings: { file: `${CONTENT_DIR}/site/settings.json`, schema: localized(settingsSchema) },
  hero: { file: `${CONTENT_DIR}/site/hero.json`, schema: localized(heroSchema) },
  facts: { file: `${CONTENT_DIR}/site/facts.json`, schema: localized(factsSchema) },
  collection: { file: `${CONTENT_DIR}/site/collection.json`, schema: localized(collectionSchema) },
  drops: { file: `${CONTENT_DIR}/site/drops.json`, schema: localized(dropsSchema) },
  reviews: { file: `${CONTENT_DIR}/site/reviews.json`, schema: localized(reviewsSchema) },
} as const;

const PRODUCT_FILE = new RegExp(`^${CONTENT_DIR}/products/([^/]+)\\.json$`);

export interface ContentIssue {
  file: string;
  path: string;
  message: string;
}

export class ContentValidationError extends Error {
  constructor(readonly issues: ContentIssue[]) {
    super(
      `Content validation failed (${issues.length} problem${issues.length === 1 ? '' : 's'}):\n` +
        issues.map(formatIssue).join('\n'),
    );
    this.name = 'ContentValidationError';
  }
}

export function formatIssue(issue: ContentIssue): string {
  return `  - ${issue.file}${issue.path ? ` > ${issue.path}` : ''}: ${issue.message}`;
}

function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((key, index) =>
      typeof key === 'number' ? `[${key}]` : index === 0 ? String(key) : ` > ${String(key)}`,
    )
    .join('');
}

const errorMap: z.core.$ZodErrorMap = (issue) =>
  issue.code === 'invalid_type' && issue.input === undefined
    ? 'is missing (required field)'
    : undefined;

function parseFile<T extends z.ZodType>(
  schema: T,
  file: string,
  raw: unknown,
  issues: ContentIssue[],
): z.output<T> | undefined {
  const result = schema.safeParse(raw, { error: errorMap });
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    issues.push({ file, path: formatPath(issue.path), message: issue.message });
  }
  return undefined;
}

/**
 * Validates every content file. Keys are repo-relative paths
 * ("src/content/site/hero.json"); a leading "/" is ignored.
 * Throws ContentValidationError listing every problem found.
 */
export function parseContentFiles(files: Record<string, unknown>): SiteContent {
  const issues: ContentIssue[] = [];
  const raw = new Map(
    Object.entries(files).map(([file, value]) => [file.replace(/^\//, ''), value] as const),
  );

  const site: Partial<Record<keyof typeof SITE_FILES, unknown>> = {};
  for (const [key, { file, schema }] of Object.entries(SITE_FILES)) {
    if (!raw.has(file)) {
      issues.push({ file, path: '', message: 'file is missing' });
      continue;
    }
    site[key as keyof typeof SITE_FILES] = parseFile(schema, file, raw.get(file), issues);
  }

  const siteFiles = new Set<string>(Object.values(SITE_FILES).map(({ file }) => file));
  const products: SiteContent['products'] = [];
  const productSlugs = new Set<string>();
  for (const [file, value] of raw) {
    if (siteFiles.has(file)) continue;
    const slug = PRODUCT_FILE.exec(file)?.[1];
    if (!slug) {
      issues.push({ file, path: '', message: 'unexpected content file (not defined in config.yml)' });
      continue;
    }
    productSlugs.add(slug);
    const data = parseFile(localized(productSchema), file, value, issues);
    if (data) products.push({ slug, data });
  }
  if (productSlugs.size === 0) {
    issues.push({ file: `${CONTENT_DIR}/products/`, path: '', message: 'needs at least one product' });
  }
  products.sort((a, b) => a.slug.localeCompare(b.slug));

  const reviews = site.reviews as Localized<Reviews> | undefined;
  if (reviews) {
    for (const locale of LOCALES) {
      reviews[locale].items.forEach((item, index) => {
        if (item.product && !productSlugs.has(item.product)) {
          issues.push({
            file: SITE_FILES.reviews.file,
            path: `${locale} > items[${index}] > product`,
            message: `refers to product "${item.product}", but ${CONTENT_DIR}/products/${item.product}.json does not exist`,
          });
        }
      });
    }
  }

  if (issues.length > 0) {
    throw new ContentValidationError(issues);
  }

  return { ...(site as Omit<SiteContent, 'products'>), products };
}
