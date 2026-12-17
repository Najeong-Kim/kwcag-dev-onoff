// ad-hoc probe: node probe.mjs <url-path> <js-steps-file>
import { readFileSync } from 'node:fs';
import { launch, openPage, sleep } from './cdp.mjs';
const [path, stepsFile] = process.argv.slice(2);
const HELP = readFileSync(new URL('./helpers.js', import.meta.url), 'utf8');
const b = await launch({ port: 9460 });
const page = await openPage(b, 'http://127.0.0.1:8765/' + path);
await page.eval(HELP + ';0');
const steps = (await import('file://' + stepsFile)).default;
try { await steps(page, sleep); } catch (e) { console.log('ERR', e.message); }
await page.close(); b.close();
