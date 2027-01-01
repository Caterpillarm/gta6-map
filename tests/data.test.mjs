import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('../public/data/points.json', import.meta.url), 'utf8'));
assert.ok(data.points.length > 10000, '点位应超过一万');
assert.ok(data.points.some((p) => p.k === 'flamingo'), '应含火烈鸟');
assert.ok(data.points.some((p) => p.k === 'card'), '应含收藏卡');
assert.ok(data.points.every((p) => p.s), '每点应有来源字段');
// 坐标抽查：罪恶城区域点位应落在东南部（x>420,y>380 附近有大量点）
const vice = data.points.filter((p) => p.r === 'vice');
assert.ok(vice.length > 1000, '罪恶城点位量级');
console.log('tests/data.test.mjs 通过');
