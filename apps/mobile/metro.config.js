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

// `@sinclair/typebox` (used by `@attedance/shared` schemas) ships a CJS build
// and an ESM build. The ESM build declares `export var Object = ...` as a
// workaround for TypeScript 7 / TS2441 ("Object" is a reserved name in CommonJS
// module scope). When Metro transpiles that ESM module it emits a CJS-ish shim
// `Object.defineProperty(exports, "__esModule", ...)` *and* an export getter for
// `Object`. Because `var Object` hoists to `undefined`, the shim runs
// `undefined.defineProperty(...)` → "Cannot read properties of undefined
// (reading 'defineProperty')" → white screen on web (the bug surfaced while
// enabling Expo Web; it would also hit Hermes on Android).
//
// The CJS build has no local `var Object` binding, so it is immune to the
// collision. Force TypeBox to resolve to the CJS build on every platform.
// Note: TypeBox's package.json "exports" map does not expose ./build/*, so
// resolve via the "require" condition which points at build/cjs/index.js.
const typeboxCjsIndex = require.resolve('@sinclair/typebox', {
  paths: [projectRoot, workspaceRoot],
});
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@sinclair/typebox') {
    return { type: 'sourceFile', filePath: typeboxCjsIndex };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
