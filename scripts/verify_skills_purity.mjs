import fs from 'node:fs';
import path from 'node:path';

const FORBIDDEN = [
  'html',
  'css',
  'javascript',
  'typescript',
  'react',
  'tailwind',
  'next.js',
  'nextjs',
  'vue',
  'svelte',
  'vite',
  'angular',
  'jquery',
];

const files = [
  path.resolve('src/data/skills.ts'),
  path.resolve('src/data/projects.ts'),
];

const arrayTokenRegex = /(?:techStack:\s*\[([^\]]*)\]|name:\s*'([^']+)')/g;
const violations = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = arrayTokenRegex.exec(content)) !== null) {
    const raw = match[1] ?? match[2] ?? '';
    const tokens = raw.split(',').map((t) => t.replace(/['"\s]/g, '').toLowerCase());
    for (const token of tokens) {
      if (!token) continue;
      for (const banned of FORBIDDEN) {
        if (token === banned || token.includes(`(${banned})`) || token.startsWith(`${banned} `)) {
          violations.push({ file: path.basename(file), token, banned });
        }
      }
    }
  }
}

if (violations.length > 0) {
  console.error('Frontend skill purity check FAILED:', violations);
  process.exit(1);
}

console.log('Skills purity check PASSED: 0 frontend skills found in skills.ts or projects.ts techStack.');
