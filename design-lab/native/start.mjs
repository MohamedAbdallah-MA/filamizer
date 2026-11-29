import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const php = process.argv[2] ?? (process.platform === 'win32' ? 'php.exe' : 'php');
const setup = spawnSync(php, ['setup.php'], { cwd, stdio: 'inherit' });
if (setup.error) throw setup.error;
if (setup.status !== 0) process.exit(setup.status ?? 1);
const server = spawn(php, ['-S', '127.0.0.1:4318', '-t', 'runtime/public', 'router.php'], { cwd, stdio: 'inherit' });
console.log('Native Filamizer reference at http://127.0.0.1:4318/preview');
server.on('error', error => { console.error(error); process.exitCode = 1; });
server.on('exit', code => { process.exitCode = code ?? 0; });
