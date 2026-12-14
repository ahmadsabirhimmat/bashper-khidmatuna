#!/usr/bin/env node
// Parses every JavaScript file under backend/ with `node --check`.
// This is the backend's static check: the backend has no ESLint setup, and a parse
// error is the class of mistake a test run can miss in a file that no test imports.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Folders that hold generated files, uploads, or dependencies.
const SKIP_DIRECTORIES = new Set(['node_modules', 'uploads', 'coverage', '.git']);

const root = path.resolve(__dirname, '..');
const files = [];

// walk collects every .js file below dir.
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIP_DIRECTORIES.has(entry.name)) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }
}

walk(root);

let failures = 0;
for (const file of files.sort()) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    failures += 1;
    console.error(`✖ ${path.relative(root, file)}`);
    console.error((result.stderr || result.stdout || '').trim());
  }
}

if (failures > 0) {
  console.error(`\n${failures} of ${files.length} JavaScript files failed the syntax check.`);
  process.exit(1);
}

console.log(`Syntax check passed for ${files.length} JavaScript files.`);
