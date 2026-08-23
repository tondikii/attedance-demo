// Kills stale dev servers left on the standard ports from a previous run
// (vite 3000, api 3001, landing 4321, metro/expo 8081). On Windows, killing
// the parent `turbo`/`bun` does not always terminate the child dev servers,
// so the next `bun dev` fails with EADDRINUSE (turbo exits with code 9).
import { execFileSync } from 'node:child_process';

const PORTS = [3000, 3001, 4321, 8081];

function findPidForPort(port) {
  try {
    const out = execFileSync(
      'netstat',
      ['-ano'],
      { encoding: 'utf8', windowsHide: true },
    );
    for (const line of out.split(/\r?\n/)) {
      const match = line.match(
        /^\s*TCP\s+[^\s]+:(\d+)\s+[^\s]+\s+LISTENING\s+(\d+)\s*$/,
      );
      if (match && Number(match[1]) === port && match[2] !== '0') {
        return Number(match[2]);
      }
    }
  } catch {
    // netstat unavailable; fall through
  }
  return null;
}

let anyKilled = false;
for (const port of PORTS) {
  const pid = findPidForPort(port);
  if (pid === null) continue;
  try {
    process.kill(pid, 'SIGKILL');
    console.log(`[dev] port ${port} was in use (pid ${pid}); killed stale dev server`);
    anyKilled = true;
  } catch (err) {
    if (err.code !== 'ESRCH') {
      console.warn(`[dev] failed to kill pid ${pid} on port ${port}: ${err.message}`);
    }
  }
}

if (anyKilled) {
  // Give the OS a moment to release the ports before turbo starts.
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
