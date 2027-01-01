import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { MapPoint, PointsFile } from '@/data/types';
import { CATEGORY_MAP } from '@/data/categories';

export const useDataStore = defineStore('data', () => {
  const points = ref<MapPoint[]>([]);
  const meta = ref<PointsFile['meta'] | null>(null);
  const loading = ref(false);
  const error = ref('');
  let promise: Promise<void> | null = null;

  const byId = computed(() => new Map(points.value.map((p) => [p.id, p])));
  const countByKind = computed(() => {
    const m = new Map<string, number>();
    for (const p of points.value) m.set(p.k, (m.get(p.k) || 0) + 1);
    return m;
  });

  function load(): Promise<void> {
    if (points.value.length) return Promise.resolve();
    if (promise) return promise;
    loading.value = true; error.value = '';
    promise = fetch(`${import.meta.env.BASE_URL}data/points.json`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = (await r.json()) as PointsFile;
        points.value = data.points;
        meta.value = data.meta;
      })
      .catch((e) => { error.value = `点位数据加载失败（${e.message}）。请检查网络后刷新。`; promise = null; })
      .finally(() => { loading.value = false; });
    return promise;
  }

  function search(query: string, limit = 30): MapPoint[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/);
    const scored: { p: MapPoint; s: number }[] = [];
    for (const p of points.value) {
      const cat = CATEGORY_MAP.get(p.k);
      const hay = `${p.z || ''} ${p.n} ${p.t || ''} ${p.a || ''} ${p.az || ''} ${cat?.nameZh || ''} ${cat?.nameEn || ''}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) continue;
      let s = 0;
      if ((p.z || '').toLowerCase().startsWith(q) || p.n.toLowerCase().startsWith(q)) s += 3;
      if ((p.z || '').includes(q) || p.n.toLowerCase().includes(q)) s += 2;
      scored.push({ p, s });
      if (scored.length > 400) break;
    }
    return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.p);
  }

  return { points, meta, loading, error, byId, countByKind, load, search };
});
