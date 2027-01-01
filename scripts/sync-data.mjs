// 数据同步：合并三份开放数据集 -> public/data/points.json
// 1) fbritoferreira/gta6 locations.json + places.json（CC BY 4.0）坐标系：1024 单位方块，Leaflet CRS.Simple lat=-y,lng=x
// 2) NoManPlay/gta6-map landmarks-cn.json（gtadb.org CC BY 4.0，中文名）坐标 gx/gy，换算 x=(gx+16384)/32, y=(16384-gy)/32
// 去重：同名（英/中，归一化）且距离 < 1.6 单位视为同一点，保留信息更全者并补中文名/区域。
// 未命名建筑（isNamed=false）不纳入，避免用无名建筑灌水凑数。
import { writeFileSync, mkdirSync } from 'node:fs';

const SOURCES = {
  locations: 'https://gta6.fbritoferreira.com/data/locations.json',
  places: 'https://gta6.fbritoferreira.com/data/places.json',
  landmarks: 'https://raw.githubusercontent.com/NoManPlay/gta6-map/main/public/data/landmarks-cn.json',
};

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.json();
}

const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '');
const round = (n) => Math.round(n * 100) / 100;

// shop 按 type 拆到游民式大类：武装国度 / 服装 / 载具与服务
function remapKind(kind, type) {
  if (kind === 'shop') {
    if (type === 'Ammu-Nation') return 'gunshop';
    if (['Clothes shop', 'Hair salon', 'Tattoo parlour', 'Shoe shop'].includes(type)) return 'clothesShop';
  }
  return kind;
}
const BLIP_KIND = {
  building: 'building', enterable: 'building', landmark: 'building', transit: 'transport',
  shop: 'shop', police: 'civic', hospital: 'civic', hotel: 'hotel', sport: 'leisure',
  food: 'food', bar: 'food', stripclub: 'food', nightclub: 'food', event: 'event',
  gas: 'shop', clothes: 'clothesShop', hair: 'clothesShop', tattoo: 'clothesShop',
  airport: 'transport', marina: 'transport', modshop: 'fence', fence: 'fence',
  gun: 'gunshop', safehouse: 'safehouse', racetrack: 'race', electronics: 'shop',
  carwash: 'shop', gym: 'leisure',
};
const PLACE_KIND = { nature: 'nature', hotel: 'hotel' };

const [locations, places, lm] = await Promise.all([
  getJson(SOURCES.locations), getJson(SOURCES.places), getJson(SOURCES.landmarks),
]);

// 中文名表 + 区域边界（用于给无 area 的点位补区域）
const zhByName = new Map();
for (const x of lm.landmarks) {
  if (x.nameZh && x.nameEn) zhByName.set(norm(x.nameEn), x.nameZh);
}
const areas = (lm.areas || []).map((a) => ({
  nameEn: a.nameEn, nameZh: a.nameZh,
  minX: (a.bounds.minGx + 16384) / 32, maxX: (a.bounds.maxGx + 16384) / 32,
  minY: (16384 - a.bounds.maxGy) / 32, maxY: (16384 - a.bounds.minGy) / 32,
})).map((a) => ({ ...a, size: (a.maxX - a.minX) * (a.maxY - a.minY) }))
  .sort((a, b) => a.size - b.size);
function areaFor(x, y) {
  const hit = areas.find((a) => x >= a.minX && x <= a.maxX && y >= a.minY && y <= a.maxY);
  return hit ? { en: hit.nameEn, zh: hit.nameZh } : null;
}

const points = [];
const grid = new Map(); // 空间索引去重
const CELL = 2;
function findDup(name, nameZh, x, y) {
  const names = new Set([norm(name), norm(nameZh)].filter(Boolean));
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const cell = grid.get(`${Math.floor(x / CELL) + dx},${Math.floor(y / CELL) + dy}`) || [];
    for (const p of cell) {
      if (Math.hypot(p.x - x, p.y - y) < 1.6 && (names.has(norm(p.n)) || (p.z && names.has(norm(p.z))))) return p;
    }
  }
  return null;
}
function add(p, dedupe = true) {
  const dup = dedupe ? findDup(p.n, p.z, p.x, p.y) : null;
  if (dup) {
    if (!dup.z && p.z) dup.z = p.z;
    if (!dup.d && p.d) dup.d = p.d;
    if (!dup.a && p.a) { dup.a = p.a; dup.az = p.az; }
    return 'dup';
  }
  points.push(p);
  const key = `${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)}`;
  if (!grid.has(key)) grid.set(key, []);
  grid.get(key).push(p);
  return 'added';
}

const stats = { locations: 0, placesAdded: 0, placesDup: 0, landmarksAdded: 0, landmarksDup: 0, landmarksSkippedUnnamed: 0 };

for (const x of locations) {
  const area = x.area ? { en: x.area, zh: zhByName.get(norm(x.area)) || '' } : areaFor(x.x, x.y);
  const p = {
    id: x.id, k: remapKind(x.kind, x.type), x: round(x.x), y: round(x.y),
    n: x.name, t: x.type || '', s: 'open-gta6-map',
  };
  const zh = zhByName.get(norm(x.name));
  if (zh) p.z = zh;
  if (x.description) p.d = x.description;
  if (area) { p.a = area.en; if (area.zh) p.az = area.zh; }
  if (x.region) p.r = x.region;
  if (x.edition) p.e = x.edition;
  // 主数据集内部同名近点多为真实 distinct 点位（如同楼多箱），不内部去重
  if (add(p, false) === 'added') stats.locations++;
}

for (const x of places) {
  const area = x.area ? { en: x.area, zh: '' } : areaFor(x.x, x.y);
  const p = {
    id: `place-${x.id}`, k: PLACE_KIND[x.kind] || x.kind, x: round(x.x), y: round(x.y),
    n: x.name, t: x.kind, s: 'open-gta6-map-places',
  };
  const zh = zhByName.get(norm(x.name));
  if (zh) p.z = zh;
  if (x.real_life) p.d = `Real-life counterpart: ${x.real_life}`;
  if (area) { p.a = area.en; if (area.zh) p.az = area.zh; }
  const res = add(p);
  if (res === 'added') stats.placesAdded++; else stats.placesDup++;
}

for (const x of lm.landmarks) {
  if (!x.isNamed) { stats.landmarksSkippedUnnamed++; continue; }
  const px = (x.coords.gx + 16384) / 32;
  const py = (16384 - x.coords.gy) / 32;
  const p = {
    id: `lm-${x.id}`, k: BLIP_KIND[x.blipType] || 'building', x: round(px), y: round(py),
    n: x.nameEn, t: x.blipType, s: 'gtadb-cn',
  };
  if (x.nameZh) p.z = x.nameZh;
  const areaEn = x.districtEn || x.areaEn;
  const areaZh = x.districtZh || x.areaZh;
  if (areaEn) { p.a = areaEn; if (areaZh) p.az = areaZh; }
  if (x.realWorldAddress) p.d = `Real-life counterpart: ${x.realWorldAddress}`;
  const res = add(p);
  if (res === 'added') stats.landmarksAdded++; else stats.landmarksDup++;
}

points.sort((a, b) => a.k.localeCompare(b.k) || a.id.localeCompare(b.id));
const byKind = {};
for (const p of points) byKind[p.k] = (byKind[p.k] || 0) + 1;
const out = {
  meta: {
    generatedAt: new Date().toISOString(),
    total: points.length,
    sources: [
      { name: 'Open GTA 6 Map (fbritoferreira) locations/places', license: 'CC BY 4.0', url: 'https://github.com/fbritoferreira/gta6' },
      { name: 'gtadb.org landmarks via NoManPlay/gta6-map (中文名)', license: 'CC BY 4.0', url: 'https://github.com/NoManPlay/gta6-map' },
    ],
    mergeStats: stats,
    byKind,
    schema: 'id,k=kind,x,y(1024单位,lat=-y),n=name,z=nameZh,t=type,d=description,a=area,az=areaZh,r=region,e=edition,s=source',
  },
  points,
};
mkdirSync(new URL('../public/data', import.meta.url), { recursive: true });
const file = new URL('../public/data/points.json', import.meta.url);
writeFileSync(file, JSON.stringify(out));
console.log(JSON.stringify({ total: points.length, stats, byKind }, null, 1));
