import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../public/data/points.json', import.meta.url), 'utf8'));
const catsSrc = readFileSync(new URL('../src/data/categories.ts', import.meta.url), 'utf8');
const catKeys = new Set([...catsSrc.matchAll(/c\('([a-zA-Z]+)',/g)].map((m) => m[1]));
const errors = [];
const ids = new Set();
const byKind = {};
let zh = 0, desc = 0, area = 0;
for (const p of data.points) {
  if (ids.has(p.id)) errors.push(`重复 id: ${p.id}`);
  ids.add(p.id);
  if (!catKeys.has(p.k)) errors.push(`未知分类 ${p.k} (${p.id})`);
  if (!(p.x >= 0 && p.x <= 1024 && p.y >= 0 && p.y <= 1024)) errors.push(`坐标越界 ${p.id} ${p.x},${p.y}`);
  if (!p.n) errors.push(`缺名称 ${p.id}`);
  byKind[p.k] = (byKind[p.k] || 0) + 1;
  if (p.z) zh++;
  if (p.d) desc++;
  if (p.a) area++;
}
const sum = Object.values(byKind).reduce((a, b) => a + b, 0);
if (sum !== data.points.length) errors.push(`分类计数勾稽失败 ${sum} != ${data.points.length}`);
if (data.meta.total !== data.points.length) errors.push('meta.total 与实际不一致');
console.log(JSON.stringify({
  total: data.points.length, kinds: Object.keys(byKind).length,
  withZhName: zh, withDescription: desc, withArea: area,
  mergeStats: data.meta.mergeStats, byKind,
}, null, 1));
if (errors.length) { console.error('校验失败:\n' + errors.slice(0, 30).join('\n')); process.exit(1); }
console.log('数据校验通过');
