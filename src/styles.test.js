import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// CSS Modules rename animation names to local ones, so every animation a
// module uses must be defined as @keyframes in that same module file.
const dir = path.dirname(new URL(import.meta.url).pathname);
const modules = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.module.css'));

describe('CSS module animations', () => {
  it.each(modules)('%s defines every keyframe it uses', (file) => {
    const css = fs.readFileSync(path.join(dir, file), 'utf8');
    const used = [...css.matchAll(/animation(?:-name)?:\s*([A-Za-z_][\w-]*)/g)].map((m) => m[1]).filter((n) => n !== 'none');
    const defined = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
    for (const name of used) expect(defined.has(name), `${file} uses undefined keyframes "${name}"`).toBe(true);
  });
});
