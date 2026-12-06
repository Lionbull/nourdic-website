import { ContentValidationError } from '../src/content.schema';
import { listContentFiles, loadSiteContent } from './content-files';

const root = process.cwd();

try {
  loadSiteContent(root);
  console.log(`Content OK (${listContentFiles(root).length} files).`);
} catch (error) {
  if (!(error instanceof ContentValidationError)) throw error;
  console.error(`\n${error.message}\n`);
  process.exitCode = 1;
}
