<script setup lang="ts">
import { computed, ref } from 'vue';
import { NProgress, NSwitch } from 'naive-ui';
import { ChevronRight } from '@lucide/vue';
import { CATEGORIES, GROUPS } from '@/data/categories';
import { titleZh, areaZh } from '@/data/zh';
import { useDataStore } from '@/stores/data';
import { useProgressStore } from '@/stores/progress';
import type { MapPoint } from '@/data/types';

const emit = defineEmits<{ (e: 'pick', p: MapPoint): void }>();
const data = useDataStore();
const progress = useProgressStore();
const onlyTodo = ref(true);
const expanded = ref<string | null>(null);
const groupMode = ref<'category' | 'region'>('category');
const regionRows = computed(() => {
  const map = new Map<string, MapPoint[]>();
  for (const pt of data.points) {
    const area = areaZh(pt) || '未知区域';
    if (!map.has(area)) map.set(area, []);
    map.get(area)!.push(pt);
  }
  return [...map.entries()]
    .map(([area, pts]) => ({ area, pts, total: pts.length, done: pts.filter((x) => progress.isDone(x.id)).length }))
    .sort((a, b) => b.total - a.total);
});

const rows = computed(() => GROUPS.map((g) => {
  const cats = CATEGORIES.filter((c) => c.group === g).map((c) => {
    const pts = data.points.filter((p) => p.k === c.key);
    const done = pts.filter((p) => progress.isDone(p.id)).length;
    return { cat: c, total: pts.length, done, pts };
  }).filter((r) => r.total);
  return { group: g, cats, total: cats.reduce((s, r) => s + r.total, 0), done: cats.reduce((s, r) => s + r.done, 0) };
}));
const totalDone = computed(() => progress.state.completed.length);
function visiblePts(pts: MapPoint[]) {
  return pts.filter((p) => !onlyTodo.value || !progress.isDone(p.id)).slice(0, 60);
}
</script>

<template>
  <div class="checklist">
    <div class="summary neon-card">
      <strong>{{ totalDone }} / {{ data.points.length }}</strong>
      <span>全部点位完成进度（本地保存，无需登录）</span>
      <n-progress type="line" :percentage="data.points.length ? Math.round(totalDone / data.points.length * 1000) / 10 : 0"
        :height="12" color="#ff2e88" rail-color="rgba(255,255,255,.14)" />
      <div class="mode-row" role="group" aria-label="分组方式">
        <button :class="{ on: groupMode === 'category' }" @click="groupMode = 'category'">按分类</button>
        <button :class="{ on: groupMode === 'region' }" @click="groupMode = 'region'">按区域</button>
      </div>
      <label class="todo-toggle">只看未完成 <n-switch v-model:value="onlyTodo" /></label>
    </div>
    <section v-if="groupMode === 'region'" class="group">
      <div v-for="r in regionRows" :key="r.area" class="cat">
        <button class="cat-head" @click="expanded = expanded === r.area ? null : r.area">
          <span class="name">{{ r.area }}</span>
          <span class="num">{{ r.done }}/{{ r.total }}</span>
          <ChevronRight :size="16" :style="{ transform: expanded === r.area ? 'rotate(90deg)' : '' }" />
        </button>
        <n-progress type="line" :percentage="r.total ? r.done / r.total * 100 : 0" :height="6" :show-indicator="false"
          color="#22d3ee" rail-color="rgba(255,255,255,.1)" />
        <div v-if="expanded === r.area" class="pts">
          <button v-for="pt in visiblePts(r.pts)" :key="pt.id" class="pt" @click="emit('pick', pt)">
            <span :class="{ done: progress.isDone(pt.id) }">{{ titleZh(pt, data.seqById.get(pt.id)) }}</span>
            <small>{{ CATEGORIES.find((c) => c.key === pt.k)?.nameZh }}</small>
          </button>
          <p v-if="!visiblePts(r.pts).length" class="empty">这个区域已全部完成</p>
          <p v-else-if="r.pts.length > 60" class="empty">仅显示前 60 个，用地图搜索找具体点位</p>
        </div>
      </div>
    </section>
    <section v-for="g in groupMode === 'category' ? rows : []" :key="g.group" class="group">
      <h4>{{ g.group }}<span>{{ g.done }}/{{ g.total }}</span></h4>
      <div v-for="r in g.cats" :key="r.cat.key" class="cat">
        <button class="cat-head" @click="expanded = expanded === r.cat.key ? null : r.cat.key">
          <span class="dot" :style="{ background: r.cat.color }" />
          <span class="name">{{ r.cat.nameZh }}</span>
          <span class="num">{{ r.done }}/{{ r.total }}</span>
          <ChevronRight :size="16" :style="{ transform: expanded === r.cat.key ? 'rotate(90deg)' : '' }" />
        </button>
        <n-progress type="line" :percentage="r.total ? r.done / r.total * 100 : 0" :height="6" :show-indicator="false"
          :color="r.cat.color" rail-color="rgba(255,255,255,.1)" />
        <div v-if="expanded === r.cat.key" class="pts">
          <button v-for="p in visiblePts(r.pts)" :key="p.id" class="pt" @click="emit('pick', p)">
            <span :class="{ done: progress.isDone(p.id) }">{{ titleZh(p, data.seqById.get(p.id)) }}</span><small>{{ areaZh(p) }}</small>
          </button>
          <p v-if="!visiblePts(r.pts).length" class="empty">这一类已全部完成</p>
          <p v-else-if="r.pts.length > 60" class="empty">仅显示前 60 个，用地图搜索找具体点位</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.checklist { display: grid; gap: 18px; padding: 16px; }
.summary { padding: 18px; display: grid; gap: 8px; }
.summary strong { font-size: 28px; }
.summary span { color: var(--muted); }
.todo-toggle { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
.mode-row { display: flex; background: rgba(255,255,255,.08); border-radius: 12px; padding: 3px; }
.mode-row button { flex: 1; border: 0; background: none; color: var(--muted); min-height: 44px; border-radius: 9px; cursor: pointer; font-size: 14px; }
.mode-row button.on { background: var(--pink); color: #fff; font-weight: 800; }
.pt span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.group h4 { display: flex; justify-content: space-between; margin: 0 0 10px; font-size: 17px; }
.group h4 span { color: var(--muted); }
.cat { margin-bottom: 10px; }
.cat-head { width: 100%; display: flex; align-items: center; gap: 9px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08); color: var(--text); border-radius: 12px; padding: 10px 12px; min-height: 48px; cursor: pointer; }
.dot { width: 11px; height: 11px; border-radius: 50%; }
.name { flex: 1; text-align: left; }
.num { color: var(--muted); font-variant-numeric: tabular-nums; }
.cat :deep(.n-progress) { margin-top: 5px; }
.pts { display: grid; gap: 6px; margin-top: 8px; max-height: 320px; overflow: auto; }
.pt { display: flex; justify-content: space-between; gap: 10px; background: none; border: 0; border-bottom: 1px solid rgba(255,255,255,.07); color: var(--text); padding: 11px 8px; min-height: 46px; cursor: pointer; text-align: left; }
.pt small { color: var(--muted); flex: none; }
.pt .done { text-decoration: line-through; color: var(--muted); }
.empty { color: var(--muted); margin: 6px 0; }
</style>
