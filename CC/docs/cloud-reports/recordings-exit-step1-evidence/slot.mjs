// One box lock over both: the script on localhost (bundled, main's commit), then on Pages only if localhost passed. Run from the root of a clean checkout; the tree at main (../mut) is served.
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const { takeBoxLockOrExit } = await import(`${process.cwd()}/scripts/procgen/boxLock.js`);
await takeBoxLockOrExit({ name: 'recordings-exit-step1 live check (localhost, then Pages)', kind: 'browser' });
const O = import.meta.dirname; const PORT = 8166;
const run = (label, base, extra = '') => { const r = spawnSync('node', [`${O}/livecheck.mjs`, O, label, base, extra], { encoding: 'utf8', timeout: 240000 }); const log = `${r.stdout}${r.stderr}`; writeFileSync(`${O}/${label}.log`, log); console.log(`== ${label}: exit ${r.status}\n${log}`); return r.status; };
const server = spawn('python3', ['scripts/serve-nocache.py', String(PORT)], { stdio: 'ignore', cwd: `${O}/../mut` });
await new Promise((r) => { setTimeout(r, 1500); });
const local = run('local', `http://localhost:${PORT}/frontend/`, '&bundled=true');
server.kill();
process.exitCode = local === 0 ? run('pages', 'https://peerinfinity.github.io/Archipelago-CC/') : 1;
if (local !== 0) console.log('== localhost did not pass: Pages NOT loaded');
