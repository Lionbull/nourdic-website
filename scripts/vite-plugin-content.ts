import { join, normalize } from 'node:path';
import type { Plugin } from 'vite';
import { CONTENT_DIR, ContentValidationError, LOCALES, type Locale } from '../src/content.schema';
import { resolveLocale } from '../src/app/content/content';
import { listContentFiles, loadSiteContent } from './content-files';

const MODULE_PREFIX = 'virtual:nourdic-content/';
const RESOLVED_PREFIX = `\0${MODULE_PREFIX}`;

/**
 * Validates content in Node and serves `virtual:nourdic-content/<locale>` as
 * plain data for that locale, so neither Zod nor other locales reach the browser.
 */
export function contentPlugin(): Plugin {
  let root = process.cwd();

  return {
    name: 'nourdic-content',
    enforce: 'pre',

    configResolved(config) {
      root = config.root;
    },

    resolveId(id) {
      return id.startsWith(MODULE_PREFIX) ? `\0${id}` : undefined;
    },

    load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return undefined;

      const locale = id.slice(RESOLVED_PREFIX.length) as Locale;
      if (!LOCALES.includes(locale)) {
        this.error(`Unknown content locale "${locale}". Expected one of: ${LOCALES.join(', ')}.`);
      }

      for (const file of listContentFiles(root)) this.addWatchFile(file);

      try {
        const content = resolveLocale(loadSiteContent(root), locale);
        return `export default ${JSON.stringify(content)};`;
      } catch (error) {
        if (error instanceof ContentValidationError) this.error(error.message);
        throw error;
      }
    },

    configureServer(server) {
      const contentDir = normalize(join(root, CONTENT_DIR));
      server.watcher.add(contentDir);

      const reload = (file: string) => {
        if (!normalize(file).startsWith(contentDir)) return;
        for (const environment of Object.values(server.environments)) {
          for (const locale of LOCALES) {
            const module = environment.moduleGraph.getModuleById(`${RESOLVED_PREFIX}${locale}`);
            if (module) environment.moduleGraph.invalidateModule(module);
          }
        }
        server.ws.send({ type: 'full-reload' });
      };

      server.watcher.on('add', reload).on('change', reload).on('unlink', reload);
    },
  };
}
