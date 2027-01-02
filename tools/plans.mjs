// The glyphs as house plans (2027-01-03): writes assets/plans/plan-<glyph>-<levels>.svg from glyphs/plan.js.
// For each glyph: the foundation alone, then the levels built up one at a time (Davar: each phase). AI also gets a few single-room mixes.
// Any other mix: open tools/plan-room/ and use "Download this sheet". Run: node tools/plans.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), req = createRequire(import.meta.url);
const G = req(path.join(root, 'glyphs/glyphs.js')), P = req(path.join(root, 'glyphs/plan.js'));
const out = path.join(root, 'assets/plans'); fs.mkdirSync(out, { recursive: true });
const sets = G.GLYPHS.map((g, k) => { const opt = g.plan.levels.filter(L => !L.fixed).map(L => L.id);
  const s = [[]].concat(opt.map((id, i) => g.plan.exclusive ? [id] : opt.slice(0, i + 1)));
  if (g.id === 'ai') s.push(['memory'], ['memory', 'rituals'], ['context', 'skills'], ['agents']);
  return s; });
let n = 0;
sets.forEach((list, k) => list.forEach(on => { const id = G.GLYPHS[k].id, all = !G.GLYPHS[k].plan.exclusive && on.length === G.GLYPHS[k].plan.levels.filter(L => !L.fixed).length, f = `plan-${id}-${all ? 'all' : on.join('-') || 'bare'}.svg`;
  fs.writeFileSync(path.join(out, f), P.sheet(k, on, { newest: on.at(-1) })); n++; }));
console.log(`${n} plan sheets in assets/plans/`);
