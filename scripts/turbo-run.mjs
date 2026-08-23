// Launches turbo via its native binary. Bun's `.bin/turbo.exe` shim crashes
// with STATUS_STACK_BUFFER_OVERRUN (0xC0000409) when stdout is not a TTY on
// Windows (e.g. Git Bash/MINGW64), which surfaces as `turbo run dev` exiting
// with code 9. Running the real binary avoids the broken shim entirely.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Candidate locations for the turbo binary, in priority order.
const candidates = [
  // Bun store: turbo@*/node_modules/turbo/bin/turbo(.exe)
  ...globBunStore(),
  // Direct optionalDependency installs.
  path.join(root, 'node_modules/@turbo/windows-64/bin/turbo.exe'),
  // npm/pnpm-style install.
  path.join(root, 'node_modules/turbo/bin/turbo.exe'),
  path.join(root, 'node_modules/turbo/bin/turbo'),
];

function globBunStore() {
  const store = path.join(root, 'node_modules/.bun');
  if (!existsSync(store)) return [];
  try {
    return readdirSync(store)
      .filter((name) => name.startsWith('turbo@'))
      .map((name) =>
        path.join(store, name, 'node_modules/turbo/bin/turbo.exe'),
      );
  } catch {
    return [];
  }
}

function resolveTurbo() {
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

const turboBin = resolveTurbo();
if (!turboBin) {
  console.error('turbo binary not found. Run `bun install` first.');
  process.exit(1);
}

// Default to `turbo run dev`, mirroring the root `dev` script.
const args = process.argv.slice(2);
const child = spawn(turboBin, args.length > 0 ? args : ['run', 'dev'], {
  stdio: 'inherit',
  cwd: root,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
child.on('error', (err) => {
  console.error(`failed to launch turbo: ${err.message}`);
  process.exit(1);
});
