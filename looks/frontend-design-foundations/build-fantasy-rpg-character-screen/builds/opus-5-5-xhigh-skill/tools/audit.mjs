// Static audit of the character screen against the BEM/token contract.
// Usage: node tools/audit.mjs <index.html>
import { readFileSync } from 'node:fs';

const src = readFileSync(process.argv[2], 'utf8');
const css = src.slice(src.indexOf('<style>'), src.indexOf('</style>'));
const rest = src.slice(src.indexOf('</style>'));

// Classes defined in CSS vs used in markup + JS templates
const cssClasses = new Set([...css.matchAll(/\.([a-z][a-z0-9-]*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)].map(m => m[1]));
const usedClasses = new Set();
for (const m of rest.matchAll(/class="([^"]+)"/g)) {
  for (const c of m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)) if (c) usedClasses.add(c);
}
// classes assembled in JS template expressions
for (const m of rest.matchAll(/'( ?[a-z][a-z0-9-]*(?:__[a-z0-9-]+)?--[a-z0-9-]+)'/g)) usedClasses.add(m[1].trim());
for (const m of rest.matchAll(/`[^`]*`/g)) {
  for (const c of m[0].matchAll(/\b((?:ui|equip|party|hero|status|stat|resist|item|prompt)-[a-z0-9-]*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)) usedClasses.add(c[1]);
}
for (const m of rest.matchAll(/classList\.(?:toggle|add|remove|contains)\('([^']+)'/g)) usedClasses.add(m[1]);
for (const m of rest.matchAll(/ui-(?:item-name|rarity|delta|badge|meter)--\$\{/g)) void m; // dynamic modifiers checked below

const dynamicModifiers = {
  'ui-item-name': ['common', 'rare', 'relic', 'locked'],
  'ui-rarity': ['common', 'rare', 'relic'],
  'ui-delta': ['gain', 'loss'],
  'ui-meter': ['hp', 'mp', 'surge', 'exp'],
  'ui-icon': ['xs', 'sm'],
};
for (const [block, mods] of Object.entries(dynamicModifiers)) for (const m of mods) usedClasses.add(`${block}--${m}`);

const orphansCss = [...cssClasses].filter(c => !usedClasses.has(c));
const orphansMarkup = [...usedClasses].filter(c => !cssClasses.has(c) && /^(ui|equip|party|hero|status|stat|resist|item|prompt|is)-/.test(c));

// Class count per element (static markup + templates)
const overBudget = [];
for (const m of rest.matchAll(/class="([^"]+)"/g)) {
  const n = m[1].replace(/\$\{[^}]*\}/g, ' X ').split(/\s+/).filter(Boolean).length;
  if (n > 3) overBudget.push(m[1]);
}

// Raw colors outside the settings layer
const settingsEnd = css.indexOf('@layer base {');
const afterSettings = css.slice(settingsEnd);
const rawColors = [...afterSettings.matchAll(/(#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(|hsl\()/g)].map(m => {
  const line = afterSettings.slice(0, m.index).split('\n').length;
  const text = afterSettings.split('\n')[line - 1].trim();
  return text;
});

// Forbidden patterns
const forbidden = {
  'transition: all': /transition:\s*all/.test(css),
  'ID selectors': /^\s*#[a-z]/m.test(css),
  'attribute selectors (outside reset)': (css.match(/\[[a-z-]+[=\]]/g) || []).filter(s => s !== '[hidden]').length > 0,
  '!important count': (css.match(/!important/g) || []).length,
};

console.log('CSS classes:', cssClasses.size, '| used classes:', usedClasses.size);
console.log('CSS classes with no markup:', orphansCss.length ? orphansCss : 'none');
console.log('Markup classes with no CSS:', orphansMarkup.length ? orphansMarkup : 'none');
console.log('Elements over 3 classes:', overBudget.length ? overBudget : 'none');
console.log('Raw colors outside tokens:', rawColors.length ? rawColors : 'none');
console.log('Forbidden checks:', forbidden);
