// Learn more: https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch the whole monorepo so workspace packages (packages/shared, packages/api-client)
// are transpiled and hot-reloaded correctly.
config.watchFolders = [workspaceRoot];

// Let Metro resolve node_modules from both the app and the monorepo root.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Bun installs packages as junctions to its isolated store (.bun). On Windows,
// Metro + junctions can load the same module through two different paths,
// which corrupts the module registry (exports undefined → "defineProperty of
// undefined"). Disable symlink resolution so Metro resolves the real file path.
config.resolver.unstable_enableSymlinks = false;
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
