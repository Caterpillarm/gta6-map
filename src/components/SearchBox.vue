<script setup lang="ts">
import { ref, watch } from 'vue';
import { NInput } from 'naive-ui';
import { Search } from '@lucide/vue';
import { useDataStore } from '@/stores/data';
import { CATEGORY_MAP } from '@/data/categories';
import { titleZh, areaZh, KIND_GLYPH } from '@/data/zh';
import { useProgressStore } from '@/stores/progress';
import type { MapPoint } from '@/data/types';

const emit = defineEmits<{ (e: 'pick', p: MapPoint): void; (e: 'open-change', open: boolean): void }>();
const data = useDataStore();
const progress = useProgressStore();
const query = ref('');
const results = ref<MapPoint[]>([]);
const active = ref(0);
const open = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

watch(query, (q) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    results.value = data.search(q, 30);
    active.value = 0;
    open.value = !!q.trim();
    emit('open-change', open.value);
  }, 160);
});
function pick(p: MapPoint) { emit('pick', p); open.value = false; emit('open-change', false); }
function onKey(e: KeyboardEvent) {
  if (!open.value) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); active.value = Math.min(active.value + 1, results.value.length - 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active.value = Math.max(active.value - 1, 0); }
  else if (e.key === 'Enter' && results.value[active.value]) pick(results.value[active.value]);
  else if (e.key === 'Escape') { open.value = false; emit('open-change', false); }
}
defineExpose({ close: () => { open.value = false; }, isOpen: () => open.value });
</script>

<template>
  <div class="search-box">
    <n-input v-model:value="query" size="large" placeholder="搜中文名 / 分类 / 区域，如：火烈鸟、保险箱、罪恶海滩" clearable
      data-testid="point-search" @keydown="onKey" @focus="open = !!query.trim()">
      <template #prefix><Search :size="18" /></template>
    </n-input>
    <div v-if="open" class="results neon-card" role="listbox">
      <p v-if="!results.length" class="empty">没找到相关点位，换个关键词试试</p>
      <button v-for="(p, i) in results" :key="p.id" class="result" :class="{ active: i === active }"
        @mouseenter="active = i" @click="pick(p)">
        <span class="glyph" :style="{ background: CATEGORY_MAP.get(p.k)?.color }">{{ KIND_GLYPH[p.k] || '点' }}</span>
        <span class="r-main"><strong>{{ titleZh(p, data.seqById.get(p.id)) }}</strong>
          <small v-if="!progress.state.settings.spoilerFree">{{ p.n }}</small></span>
        <span class="r-meta">{{ CATEGORY_MAP.get(p.k)?.nameZh }} · {{ areaZh(p) }}{{ progress.isDone(p.id) ? ' · 已完成' : '' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.search-box { position: relative; width: min(520px, 100%); }
.search-box :deep(.n-input) { font-size: 16px; /* 防 iOS 聚焦缩放 */ background: rgba(18,7,31,.88); backdrop-filter: blur(10px); }
.results { position: absolute; top: calc(100% + 8px); left: 0; right: 0; max-height: min(56vh, 480px); overflow: auto; padding: 6px; z-index: 1200; background: rgba(26,10,48,.97); }
.result { width: 100%; display: flex; align-items: center; gap: 10px; text-align: left; background: none; border: 0; color: var(--text); padding: 11px 10px; border-radius: 12px; cursor: pointer; min-height: 52px; }
.result.active { background: rgba(255,46,136,.18); }
.glyph { width: 30px; height: 30px; border-radius: 9px; flex: none; display: flex; align-items: center; justify-content: center;
  color: #18051f; font-weight: 900; font-size: 14px; }
.r-main { flex: 1; min-width: 0; }
.r-main strong, .r-main small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.r-main small, .r-meta { color: var(--muted); font-size: 12px; }
.r-meta { flex: none; max-width: 38%; text-align: right; }
.empty { color: var(--muted); padding: 14px; margin: 0; }
</style>
