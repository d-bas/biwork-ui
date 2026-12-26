import fs from 'node:fs';
import path from 'node:path';

const pkgName = process.argv[2];
if (!pkgName) {
  console.error('Usage: node scripts/prepare-dist.mjs <tokens|core|react|angular>');
  process.exit(1);
}

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'packages', pkgName);
const DIST_DIR = path.join(ROOT, 'dist', 'packages', pkgName);
const pkg = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'package.json'), 'utf8'));
const version = pkg.version;

fs.mkdirSync(DIST_DIR, { recursive: true });

// For Angular, ng-packagr writes dist/packages/angular/package.json with generated secondary exports.
const distPkgPath = path.join(DIST_DIR, 'package.json');
const basePkg =
  pkgName === 'angular' && fs.existsSync(distPkgPath)
    ? JSON.parse(fs.readFileSync(distPkgPath, 'utf8'))
    : pkg;

const finalPkg = {
  ...pkg,
  ...basePkg,
  version,
  license: pkg.license ?? 'MIT',
  author: pkg.author,
  homepage: pkg.homepage,
  repository: pkg.repository,
  bugs: pkg.bugs,
  keywords: pkg.keywords,
  publishConfig: pkg.publishConfig ?? { access: 'public' },
};

// Rewrite workspace:* dependencies to real semver ranges for npmjs publish
for (const section of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
  if (!finalPkg[section]) continue;
  for (const [dep, range] of Object.entries(finalPkg[section])) {
    if (range === 'workspace:*' || range === 'workspace:^') {
      finalPkg[section][dep] = `^${version}`;
    }
  }
}

fs.writeFileSync(distPkgPath, JSON.stringify(finalPkg, null, 2) + '\n', 'utf8');

// Copy README & LICENSE for npmjs package pages
for (const doc of ['README.md', 'LICENSE']) {
  const srcDoc = path.join(ROOT, doc);
  if (fs.existsSync(srcDoc)) {
    fs.copyFileSync(srcDoc, path.join(DIST_DIR, doc));
  }
}

console.log(`Prepared dist/packages/${pkgName} (v${version}) for npm publish.`);
