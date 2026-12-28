import { existsSync, realpathSync, rmSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const inOneDrive = project.split(sep).some((part) => /^OneDrive(?: - .+)?$/i.test(part));
const output = join(project, '.next');

// Windows can report synced directories as files in a directory listing.
// Remove only the generated production folders, using Node's native remover.
if (process.platform === 'win32' && inOneDrive && existsSync(output)) {
  if (realpathSync(output) !== output) throw new Error('Unexpected linked build directory');
  if (!existsSync(join(output, 'lock'))) {
    for (const name of ['server', 'static', 'types', 'diagnostics', 'node_modules']) {
      const folder = join(output, name);
      if (existsSync(folder) && realpathSync(folder) === folder) {
        rmSync(folder, { recursive: true, force: true, maxRetries: 3 });
      }
    }
  }
}
