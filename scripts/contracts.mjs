// Keeps this repository in step with the service.
//   node scripts/contracts.mjs --update   copies the contract files from the service and writes the types
//   node scripts/contracts.mjs --check    fails when a copy or the types are out of date
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const settings = path.join(root, '.env');
if (existsSync(settings)) process.loadEnvFile(settings);
const service = path.resolve(root, process.env.BUGSTENCIL_SERVICE ?? '../bug-stencil-service');
const files = ['openapi.json', 'score-cases.json'];
const typesFile = path.join(root, 'src/shared/api/contract.ts');
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

// Binary bodies, which the app handles as files.
const skipped = new Set(['IFormFile', 'Stream']);

function typeOf(schema) {
  if (schema.$ref) return schema.$ref.split('/').at(-1);
  if (schema.oneOf) return [...new Set(schema.oneOf.map(typeOf))].join(' | ');
  if (schema.enum) return schema.enum.map((value) => (value === null ? 'null' : `'${value}'`)).join(' | ');
  const names = [schema.type].flat().map((type) => {
    if (type === 'integer' || type === 'number') return 'number';
    if (type === 'string' || type === 'boolean' || type === 'null') return type;
    if (type === 'array') return `${typeOf(schema.items)}[]`;
    if (type === 'object' && schema.additionalProperties) {
      return `Record<string, ${typeOf(schema.additionalProperties)}>`;
    }
    throw new Error(`No TypeScript type for ${JSON.stringify(schema)}`);
  });
  return [...names.filter((name) => name !== 'null'), ...names.filter((name) => name === 'null')].join(' | ');
}

export function generateTypes(document) {
  const blocks = Object.entries(document.components.schemas)
    .filter(([name]) => !skipped.has(name))
    .map(([name, schema]) => {
      if (!schema.properties) return `export type ${name} = ${typeOf(schema)};`;
      const required = new Set(schema.required ?? []);
      const lines = Object.entries(schema.properties).map(
        ([property, value]) => `  ${property}${required.has(property) ? '' : '?'}: ${typeOf(value)};`,
      );
      return `export interface ${name} {\n${lines.join('\n')}\n}`;
    });
  return `// Written by scripts/contracts.mjs from contracts/openapi.json. Do not edit.\n\n${blocks.join('\n\n')}\n`;
}

const update = process.argv.includes('--update');
const problems = [];

for (const file of files) {
  const copy = path.join(root, 'contracts', file);
  const source = path.join(service, 'contracts', file);
  if (!existsSync(source)) {
    console.log(`Service not found at ${service}. Skipped the comparison of ${file}.`);
  } else if (update) {
    writeFileSync(copy, read(source));
  } else if (read(source) !== read(copy)) {
    problems.push(`contracts/${file} differs from the service`);
  }
}

const types = generateTypes(JSON.parse(read(path.join(root, 'contracts/openapi.json'))));
if (update) writeFileSync(typesFile, types);
else if (!existsSync(typesFile) || read(typesFile) !== types)
  problems.push('src/shared/api/contract.ts is out of date');

if (problems.length > 0) {
  console.error(`${problems.join('\n')}\nRun: npm run contracts:update`);
  process.exit(1);
}
console.log(update ? 'Contract files updated.' : 'Contract files are up to date.');
