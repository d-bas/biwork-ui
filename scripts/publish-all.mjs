import { execFileSync } from 'node:child_process';
import path from 'node:path';

const isDryRun = process.argv.includes('--dry-run');
const ORDER = ['tokens', 'core', 'react', 'angular'];

for (const name of ORDER) {
  const cwd = path.join(process.cwd(), 'dist', 'packages', name);
  const args = ['publish', '--access', 'public'];
  if (isDryRun) args.push('--dry-run');

  console.log(`\n=== ${isDryRun ? '[DRY RUN] ' : ''}Publishing @biwork/${name} ===`);
  execFileSync('npm', args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

console.log(`\nDone (${isDryRun ? 'dry-run' : 'published'}): ${ORDER.map((n) => `@biwork/${n}`).join(', ')}`);
