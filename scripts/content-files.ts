import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import {
  CONTENT_DIR,
  ContentValidationError,
  parseContentFiles,
  type ContentIssue,
  type SiteContent,
} from '../src/content.schema';

export function listContentFiles(root: string): string[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return walk(path);
      return entry.name.endsWith('.json') ? [path] : [];
    });
  return walk(join(root, CONTENT_DIR));
}

function findMissingMedia(
  value: unknown,
  publicDir: string,
  file: string,
  path: string,
  issues: ContentIssue[],
) {
  if (typeof value === 'string') {
    if (value.startsWith('/uploads/') && !existsSync(join(publicDir, ...value.split('/')))) {
      issues.push({ file, path, message: `image "${value}" does not exist in public${value}` });
    }
  } else if (Array.isArray(value)) {
    value.forEach((item, index) =>
      findMissingMedia(item, publicDir, file, `${path}[${index}]`, issues),
    );
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      findMissingMedia(item, publicDir, file, path ? `${path} > ${key}` : key, issues);
    }
  }
}

/**
 * Reads and validates every content file from disk, including that referenced
 * uploads exist. Throws ContentValidationError listing every problem.
 */
export function loadSiteContent(root: string): SiteContent {
  const issues: ContentIssue[] = [];
  const files: Record<string, unknown> = {};

  for (const absolute of listContentFiles(root)) {
    const file = relative(root, absolute).split(sep).join('/');
    try {
      files[file] = JSON.parse(readFileSync(absolute, 'utf8'));
    } catch (error) {
      issues.push({ file, path: '', message: `invalid JSON: ${(error as Error).message}` });
    }
  }

  for (const [file, value] of Object.entries(files)) {
    findMissingMedia(value, join(root, 'public'), file, '', issues);
  }

  try {
    const content = parseContentFiles(files);
    if (issues.length === 0) return content;
  } catch (error) {
    if (!(error instanceof ContentValidationError)) throw error;
    issues.unshift(...error.issues);
  }
  throw new ContentValidationError(issues);
}
