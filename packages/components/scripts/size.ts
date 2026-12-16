// Fails when a component's gzip size is over its budget in size-budget.json.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

interface Entry {
  name: string;
  entry: string;
  external: string[];
  maxGzipBytes: number;
}

const root = new URL('..', import.meta.url).pathname;
const { entries } = JSON.parse(
  readFileSync(new URL('../size-budget.json', import.meta.url), 'utf8'),
) as {
  entries: Entry[];
};

let failed = false;
for (const { name, entry, external, maxGzipBytes } of entries) {
  const result = await build({
    root,
    logLevel: 'silent',
    configFile: false,
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ['es'], fileName: 'out' },
      rolldownOptions: { external },
    },
  });
  const outputs = Array.isArray(result)
    ? result.flatMap((r) => ('output' in r ? r.output : []))
    : [];
  const code = outputs.map((o) => ('code' in o ? o.code : '')).join('');
  const size = gzipSync(code).length;
  const over = size > maxGzipBytes;
  failed ||= over;
  console.log(
    `${over ? 'OVER ' : 'ok   '} ${name}: ${String(size)} B gzip (budget ${String(maxGzipBytes)} B)`,
  );
}
if (failed) {
  console.error(
    'A component is over its size budget. Make it smaller, or change the budget in a reviewed PR.',
  );
  process.exit(1);
}
