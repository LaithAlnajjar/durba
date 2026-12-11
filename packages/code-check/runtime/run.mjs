// Runs every unit in units.json and prints the failures as a JSON list. Node strips the types.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const units = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const failures = [];
console.log = () => {};
for (const { path, name } of units) {
  console.error(name); // names the culprit if a unit never ends
  try {
    await import(pathToFileURL(path).href);
  } catch (error) {
    const line = new RegExp(`${path}:(\\d+)`).exec(error.stack ?? '')?.[1] ?? '?';
    failures.push(`${name}, code line ${line}: ${error.message}`);
  }
}
process.stdout.write(JSON.stringify(failures));
