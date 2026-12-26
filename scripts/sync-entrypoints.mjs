import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VERSION = '0.1.0';

const COMMON_META = {
  version: VERSION,
  license: 'MIT',
  author: 'Dmitry Bas',
  homepage: 'https://github.com/d-bas/biwork-ui#readme',
  repository: {
    type: 'git',
    url: 'git+https://github.com/d-bas/biwork-ui.git',
  },
  bugs: {
    url: 'https://github.com/d-bas/biwork-ui/issues',
  },
  publishConfig: {
    access: 'public',
  },
};

function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== 'src' && e.name !== 'node_modules')
    .map((e) => e.name)
    .sort();
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// 1. @biwork/tokens
const tokensPkgPath = path.join(ROOT, 'packages/tokens/package.json');
const tokensPkg = JSON.parse(fs.readFileSync(tokensPkgPath, 'utf8'));
const cssFiles = fs
  .readdirSync(path.join(ROOT, 'packages/tokens/src/components'))
  .filter((f) => f.endsWith('.css'))
  .sort();

const tokensExports = {
  '.': { types: './index.d.ts', import: './index.js' },
  './styles.css': './styles.css',
  './tokens.css': './tokens.css',
  './components.css': './components.css',
  './theme.css': './theme.css',
  './components/*.css': './components/*.css',
  './package.json': './package.json',
};

writeJson(tokensPkgPath, {
  ...tokensPkg,
  ...COMMON_META,
  keywords: ['biwork', 'design-tokens', 'css', 'tailwind', 'rtl', 'hebrew', 'ui'],
  exports: tokensExports,
  files: ['*.js', '*.d.ts', '*.map', 'styles.css', 'tokens.css', 'components.css', 'components/*.css', 'theme.css', 'README.md', 'LICENSE'],
});

// 2. @biwork/core
const corePkgPath = path.join(ROOT, 'packages/core/package.json');
const corePkg = JSON.parse(fs.readFileSync(corePkgPath, 'utf8'));
const coreComponents = listDirs(path.join(ROOT, 'packages/core/src/components'));

const coreExports = {
  '.': { types: './index.d.ts', import: './index.js' },
  './utils': { types: './utils/index.d.ts', import: './utils/index.js' },
};
for (const comp of coreComponents) {
  coreExports[`./${comp}`] = {
    types: `./components/${comp}/index.d.ts`,
    import: `./components/${comp}/index.js`,
  };
}
coreExports['./package.json'] = './package.json';

writeJson(corePkgPath, {
  ...corePkg,
  ...COMMON_META,
  keywords: ['biwork', 'headless', 'ui', 'components', 'typescript', 'rtl'],
  exports: coreExports,
  files: ['**/*.js', '**/*.d.ts', '**/*.map', 'README.md', 'LICENSE'],
});

// 3. @biwork/react
const reactPkgPath = path.join(ROOT, 'packages/react/package.json');
const reactPkg = JSON.parse(fs.readFileSync(reactPkgPath, 'utf8'));
const reactComponents = listDirs(path.join(ROOT, 'packages/react/src/components'));

const reactExports = {
  '.': { types: './index.d.ts', import: './index.js' },
};
for (const comp of reactComponents) {
  reactExports[`./${comp}`] = {
    types: `./components/${comp}/index.d.ts`,
    import: `./${comp}/index.js`,
  };
}
reactExports['./package.json'] = './package.json';

writeJson(reactPkgPath, {
  ...reactPkg,
  ...COMMON_META,
  keywords: ['biwork', 'react', 'ui', 'components', 'design-system', 'rtl', 'hebrew', 'tailwind'],
  exports: reactExports,
  files: ['**/*.js', '**/*.d.ts', '**/*.map', 'README.md', 'LICENSE'],
  dependencies: {
    '@biwork/core': 'workspace:*',
    '@biwork/tokens': 'workspace:*',
  },
  peerDependencies: {
    react: '^19.0.0',
    'react-dom': '^19.0.0',
    '@tabler/icons-react': '>=3.0.0',
  },
  peerDependenciesMeta: {
    '@tabler/icons-react': { optional: true },
  },
});

// 4. @biwork/angular (ng-packagr generates exports for all secondary entrypoints automatically)
const ngPkgPath = path.join(ROOT, 'packages/angular/package.json');
const ngPkg = JSON.parse(fs.readFileSync(ngPkgPath, 'utf8'));
const ngComponents = listDirs(path.join(ROOT, 'packages/angular'));

writeJson(ngPkgPath, {
  ...ngPkg,
  ...COMMON_META,
  keywords: ['biwork', 'angular', 'ui', 'components', 'design-system', 'rtl', 'hebrew'],
  dependencies: {
    '@biwork/core': 'workspace:*',
    '@biwork/tokens': 'workspace:*',
    tslib: '^2.8.1',
  },
  peerDependencies: {
    '@angular/common': '^21.0.0 || ^22.0.0',
    '@angular/core': '^21.0.0 || ^22.0.0',
    '@angular/forms': '^21.0.0 || ^22.0.0',
    rxjs: '^7.5.0',
  },
  files: ['**/*', 'README.md', 'LICENSE'],
});

// 5. Update tsconfig.base.json paths so all subpath imports resolve in monorepo
const tsconfigBasePath = path.join(ROOT, 'tsconfig.base.json');
const tsconfigBase = JSON.parse(fs.readFileSync(tsconfigBasePath, 'utf8'));
tsconfigBase.compilerOptions.paths = {
  '@biwork/tokens': ['./packages/tokens/src/index.ts'],
  '@biwork/core': ['./packages/core/src/index.ts'],
  '@biwork/core/utils': ['./packages/core/src/utils/index.ts'],
  '@biwork/core/*': ['./packages/core/src/components/*/index.ts'],
  '@biwork/react': ['./packages/react/src/index.ts'],
  '@biwork/react/*': ['./packages/react/src/components/*/index.ts'],
  '@biwork/angular': ['./packages/angular/src/public-api.ts'],
  '@biwork/angular/*': ['./packages/angular/*/index.ts'],
};
writeJson(tsconfigBasePath, tsconfigBase);

console.log(
  `Synced entrypoints (v${VERSION}): tokens=${cssFiles.length} css, core=${coreComponents.length}, react=${reactComponents.length}, angular=${ngComponents.length}`,
);
