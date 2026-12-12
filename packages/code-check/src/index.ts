import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';

/** A piece of code that must run on its own. It fails by throwing, so put assertions in it. */
export interface Unit {
  /** Shown in error messages, e.g. `hashing/01-counting.mdx:40`. */
  name: string;
  code: string;
}

/** Names a unit can use without declaring them. See prelude.py and prelude.ts. */
const PRELUDE = [
  'Heap',
  'ListNode',
  'TreeNode',
  'listFrom',
  'listToArray',
  'treeFrom',
  'treeToArray',
] as const;

const RUNTIME = join(import.meta.dirname, '../runtime');
const TIMEOUT_MS = 120_000;

/** Runs each unit in its own namespace and returns one message per failure. */
export function runPython(units: Unit[]): string[] {
  return inTempDir((dir) => {
    writeFileSync(join(dir, 'units.json'), JSON.stringify(units));
    return run('python3', [join(dir, 'run.py'), join(dir, 'units.json')]);
  });
}

/** Type checks every unit in strict mode, then runs the ones that pass. */
export function runTypeScript(units: Unit[]): string[] {
  return inTempDir((dir) => {
    const files = units.map((unit, i) => {
      const path = join(dir, `unit-${i}.ts`);
      writeFileSync(path, withPrelude(unit.code));
      return { path, name: unit.name };
    });
    const typeErrors = typecheck(files);
    if (typeErrors.length > 0) return typeErrors;
    writeFileSync(join(dir, 'units.json'), JSON.stringify(files));
    return run(process.execPath, [join(dir, 'run.mjs'), join(dir, 'units.json')]);
  });
}

/** Parses without running, for imported solutions and code fragments. */
export function pythonSyntaxErrors(units: Unit[]): string[] {
  return inTempDir((dir) => {
    writeFileSync(join(dir, 'units.json'), JSON.stringify(units));
    return run('python3', [join(dir, 'run.py'), join(dir, 'units.json'), '--syntax-only']);
  });
}

export function typeScriptSyntaxErrors(units: Unit[]): string[] {
  return units.flatMap(({ name, code }) =>
    (ts.transpileModule(code, { reportDiagnostics: true }).diagnostics ?? []).map(
      (d) => `${name}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`,
    ),
  );
}

/** Kept on one line so the unit's own line numbers stay right. */
function withPrelude(code: string): string {
  const missing = PRELUDE.filter(
    (name) => !new RegExp(`(?:class|function|const|interface)\\s+${name}\\b`).test(code),
  );
  return `import assert from 'node:assert/strict'; import { ${missing.join(', ')} } from './prelude.ts'; ${code}\nexport {};\n`;
}

function typecheck(files: { path: string; name: string }[]): string[] {
  const program = ts.createProgram(
    files.map((f) => f.path),
    {
      strict: true,
      noEmit: true,
      allowImportingTsExtensions: true,
      target: ts.ScriptTarget.ES2024,
      module: ts.ModuleKind.NodeNext,
      lib: ['lib.es2024.d.ts'],
      types: ['node'],
      typeRoots: [join(import.meta.dirname, '../node_modules/@types')],
    },
  );
  // Keyed by source file, not path: TypeScript reports paths with forward slashes even on Windows.
  const names = new Map(files.map((f) => [program.getSourceFile(f.path), f.name]));
  return ts.getPreEmitDiagnostics(program).map((d) => {
    const line = d.file ? d.file.getLineAndCharacterOfPosition(d.start ?? 0).line + 1 : 0;
    const name = (d.file && names.get(d.file)) ?? d.file?.fileName ?? 'TypeScript';
    return `${name}, code line ${line}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`;
  });
}

function run(command: string, args: string[]): string[] {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    timeout: TIMEOUT_MS,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) return [`${command}: ${result.error.message}. ${result.stderr.slice(-2000)}`];
  if (result.status !== 0) return [`${command} stopped early: ${result.stderr.slice(-2000)}`];
  return JSON.parse(result.stdout) as string[];
}

function inTempDir<T>(work: (dir: string) => T): T {
  const dir = mkdtempSync(join(tmpdir(), 'lt-code-check-'));
  try {
    cpSync(RUNTIME, dir, { recursive: true });
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    return work(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
