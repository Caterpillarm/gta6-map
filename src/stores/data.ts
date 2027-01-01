import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { MapPoint, PointsFile } from '@/data/types';
import { CATEGORY_MAP } from '@/data/categories';
import { titleZh, areaZh, subtypeZh } from '@/data/zh';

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
  /** 同类内序号（中文标题「第 N 个」用） */
  const seqById = computed(() => {
    const m = new Map<string, number>();
    const seen = new Map<string, number>();
    for (const p of points.value) {
      const n = (seen.get(p.k) || 0) + 1;
      seen.set(p.k, n);
      m.set(p.id, n);
    }
    return m;
  });
  const loadPct = ref(0);

  function load(): Promise<void> {
    if (points.value.length) return Promise.resolve();
    if (promise) return promise;
    loading.value = true; error.value = ''; loadPct.value = 0;
    promise = fetch(`${import.meta.env.BASE_URL}data/points.json`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        // 流式读取报进度（Pages gzip 后约 0.45MB，content-length 为压缩后长度，百分比封顶 99）
        const total = Number(r.headers.get('content-length') || 0);
        let text: string;
        if (r.body && total > 0) {
          const reader = r.body.getReader();
          const chunks: Uint8Array[] = [];
          let got = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            got += value.length;
            loadPct.value = Math.min(99, Math.round((got / total) * 100));
          }
          const buf = new Uint8Array(got);
          let off = 0;
          for (const c of chunks) { buf.set(c, off); off += c.length; }
          text = new TextDecoder().decode(buf);
        } else {
          text = await r.text();
        }
        const data = JSON.parse(text) as PointsFile;
        points.value = data.points;
        meta.value = data.meta;
        loadPct.value = 100;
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
      const hay = `${titleZh(p, seqById.value.get(p.id))} ${p.z || ''} ${p.n} ${subtypeZh(p)} ${p.t || ''} ${areaZh(p)} ${p.a || ''} ${cat?.group || ''} ${cat?.nameZh || ''} ${cat?.nameEn || ''}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) continue;
      let s = 0;
      if ((p.z || '').toLowerCase().startsWith(q) || p.n.toLowerCase().startsWith(q)) s += 3;
      if ((p.z || '').includes(q) || p.n.toLowerCase().includes(q)) s += 2;
      scored.push({ p, s });
      if (scored.length > 400) break;
    }
    return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.p);
  }

  return { points, meta, loading, loadPct, error, byId, countByKind, seqById, load, search };
});
