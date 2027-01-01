<script setup lang="ts">
import { computed, ref } from 'vue';
import { NProgress, NSwitch } from 'naive-ui';
import { ChevronRight } from '@lucide/vue';
import { CATEGORIES, GROUPS } from '@/data/categories';
import { useDataStore } from '@/stores/data';
import { useProgressStore } from '@/stores/progress';
import type { MapPoint } from '@/data/types';

const emit = defineEmits<{ (e: 'pick', p: MapPoint): void }>();
const data = useDataStore();
const progress = useProgressStore();
const onlyTodo = ref(true);
const expanded = ref<string | null>(null);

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
      <label class="todo-toggle">只看未完成 <n-switch v-model:value="onlyTodo" /></label>
    </div>
    <section v-for="g in rows" :key="g.group" class="group">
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
            <span :class="{ done: progress.isDone(p.id) }">{{ p.z || p.n }}</span><small>{{ p.az || p.a || '' }}</small>
          </button>
          <p v-if="!visiblePts(r.pts).length" class="empty">这一类已全部完成 🎉</p>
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
