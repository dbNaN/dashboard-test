import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInstrumenter } from 'istanbul-lib-instrument';

const output = resolve('dist/cypress-coverage/browser');
const instrumenter = createInstrumenter({ esModules: true, produceSourceMap: true });
let instrumentedChunks = 0;

for (const name of await readdir(output)) {
  if (!name.endsWith('.js.map')) continue;

  const mapPath = resolve(output, name);
  const map = JSON.parse(await readFile(mapPath, 'utf8'));
  if (!map.sources.some((source) => source.startsWith('src/'))) continue;

  map.sources = map.sources.map((source) => resolve(source).replaceAll('\\', '/'));
  const jsPath = mapPath.slice(0, -4);
  const source = (await readFile(jsPath, 'utf8')).replace(/\n\/\/# sourceMappingURL=.*\s*$/, '');
  const instrumented = instrumenter.instrumentSync(source, jsPath, map);

  await writeFile(jsPath, `${instrumented}\n//# sourceMappingURL=${name}\n`);
  await writeFile(mapPath, JSON.stringify(instrumenter.lastSourceMap()));
  instrumentedChunks++;
}

if (instrumentedChunks === 0) {
  throw new Error('No Angular application chunks were instrumented. Check the build source maps.');
}

console.log(`Instrumented ${instrumentedChunks} Angular chunks for Cypress.`);
