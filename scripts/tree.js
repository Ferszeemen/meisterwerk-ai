/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS utility */
const fs = require('fs');
const path = require('path');

const IGNORE = new Set([
  'node_modules',
  '.git',
  '.idea',
  '.vscode',
  'dist',
  'build',
  'coverage',
  '.next',
  '.nuxt',
  '.cache',
  '.DS_Store'
]);

function tree(dir, prefix = '') {
  const entries = fs.readdirSync(dir, {
    withFileTypes: true
  }).filter(entry => !IGNORE.has(entry.name));

  let result = '';

  entries.forEach((entry, index) => {
    const last = index === entries.length - 1;

    result +=
      prefix +
      (last ? '└── ' : '├── ') +
      entry.name +
      (entry.isDirectory() ? '/' : '') +
      '\n';

    if (entry.isDirectory()) {
      result += tree(
        path.join(dir, entry.name),
        prefix + (last ? '    ' : '│   ')
      );
    }
  });

  return result;
}

const root = process.cwd();

const result =
  path.basename(root) + '/\n' +
  tree(root);

fs.writeFileSync(
  'project-structure.txt',
  result,
  'utf8'
);

console.log('✓created project-structure.txt');
