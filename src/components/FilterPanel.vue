<script setup lang="ts">
import { computed, ref } from 'vue';
import { NButton, NCheckbox, NInput, NSwitch, NCollapse, NCollapseItem, NRadioGroup, NRadioButton, NPopconfirm } from 'naive-ui';
import { Search, CheckCheck, Eraser, Trash2, EyeOff } from '@lucide/vue';
import { CATEGORIES, GROUPS } from '@/data/categories';
import { useProgressStore } from '@/stores/progress';

const props = defineProps<{ countByKind: Map<string, number>; doneByKind: Map<string, number> }>();
const emit = defineEmits<{ (e: 'change'): void }>();
const progress = useProgressStore();
const catQuery = ref('');

const enabled = computed({
  get: () => new Set(progress.state.settings.enabledKinds ?? CATEGORIES.map((c) => c.key)),
  set: (s: Set<string>) => {
    progress.state.settings.enabledKinds = s.size === CATEGORIES.length ? null : [...s];
    emit('change');
  },
});
function toggleKind(key: string, on: boolean) {
  const s = new Set(enabled.value);
  if (on) s.add(key); else s.delete(key);
  progress.state.settings.preset = 'custom';
  enabled.value = s;
}
/** 双击/长按分类：只看这一类（再双击恢复全部） */
function soloKind(key: string) {
  const cur = enabled.value;
  if (cur.size === 1 && cur.has(key)) { progress.applyPreset('all'); }
  else { progress.state.settings.preset = 'custom'; progress.state.settings.enabledKinds = [key]; }
  emit('change');
}
let pressTimer: ReturnType<typeof setTimeout> | undefined;
function pressStart(key: string) { pressTimer = setTimeout(() => soloKind(key), 550); }
function pressEnd() { clearTimeout(pressTimer); }
const COMMON = ['flamingo', 'card', 'package', 'loot', 'vehicle', 'event', 'safe', 'weapon'];
const commonCats = COMMON.map((k) => CATEGORIES.find((c) => c.key === k)!).filter(Boolean);
function toggleGroup(group: string, on: boolean) {
  progress.state.settings.preset = 'custom';
  const s = new Set(enabled.value);
  for (const c of CATEGORIES.filter((x) => x.group === group)) on ? s.add(c.key) : s.delete(c.key);
  enabled.value = s;
}
function selectAll() { progress.applyPreset('all'); emit('change'); }
function clearAll() { progress.state.settings.preset = 'custom'; enabled.value = new Set(); }
function onlyCollectible() {
  progress.state.settings.onlyCollectible = !progress.state.settings.onlyCollectible;
  if (progress.state.settings.onlyCollectible) enabled.value = new Set(CATEGORIES.filter((c) => c.collectible).map((c) => c.key));
  else selectAll();
}
const groups = computed(() => GROUPS.map((g) => ({
  group: g,
  cats: CATEGORIES.filter((c) => c.group === g && (!catQuery.value || c.nameZh.includes(catQuery.value) || c.nameEn.toLowerCase().includes(catQuery.value.toLowerCase()))),
})).filter((g) => g.cats.length));
const groupCount = (g: string) => CATEGORIES.filter((c) => c.group === g).reduce((s, c) => s + (props.countByKind.get(c.key) || 0), 0);
const groupDone = (g: string) => CATEGORIES.filter((c) => c.group === g).reduce((s, c) => s + (props.doneByKind.get(c.key) || 0), 0);
</script>

<template>
  <div class="filter-panel">
    <div class="preset-row" role="group" aria-label="常用预设">
      <button :class="{ on: progress.state.settings.preset === 'collect' }" @click="progress.applyPreset('collect'); emit('change')">只看收藏</button>
      <button :class="{ on: progress.state.settings.preset === 'todo' }" @click="progress.applyPreset('todo'); emit('change')">只看未完成</button>
      <button :class="{ on: progress.state.settings.preset === 'all' }" @click="progress.applyPreset('all'); emit('change')">全部</button>
    </div>
    <div class="common-row">
      <span class="common-label">常用</span>
      <button v-for="c in commonCats" :key="c.key" class="common-chip" :class="{ on: enabled.has(c.key) && enabled.size === 1 }"
        :style="{ '--accent': c.color }" @click="soloKind(c.key)">{{ c.nameZh }}</button>
    </div>
    <p class="hint">双击或长按任意分类 = 只看这一类，再双击恢复全部。</p>
    <div class="row">
      <n-input v-model:value="catQuery" placeholder="搜索分类" clearable size="large">
        <template #prefix><Search :size="16" /></template>
      </n-input>
    </div>
    <div class="row btns">
      <n-button size="small" class="touch-btn" @click="selectAll"><template #icon><CheckCheck :size="15" /></template>全选</n-button>
      <n-button size="small" class="touch-btn" @click="clearAll"><template #icon><Eraser :size="15" /></template>清除</n-button>
      <n-button size="small" class="touch-btn" :type="progress.state.settings.onlyCollectible ? 'primary' : 'default'" @click="onlyCollectible">只看可收集</n-button>
    </div>
    <div class="row between">
      <span><EyeOff :size="15" /> 防剧透（隐藏说明）</span>
      <n-switch v-model:value="progress.state.settings.spoilerFree" />
    </div>
    <div class="row between">
      <span>显示标点名称</span>
      <n-switch v-model:value="progress.state.settings.showNames" @update:value="emit('change')" />
    </div>
    <n-radio-group v-model:value="progress.state.settings.statusFilter" size="large" class="status" @update:value="emit('change')">
      <n-radio-button value="all">全部</n-radio-button>
      <n-radio-button value="todo">未完成</n-radio-button>
      <n-radio-button value="done">已完成</n-radio-button>
    </n-radio-group>
    <n-collapse :default-expanded-names="['重要', '收藏']" arrow-placement="right">
      <n-collapse-item v-for="g in groups" :key="g.group" :name="g.group">
        <template #header>
          <span class="group-head">{{ g.group }}<small>{{ groupDone(g.group) }}/{{ groupCount(g.group) }}</small></span>
        </template>
        <template #header-extra>
          <span class="group-actions" @click.stop>
            <button @click="toggleGroup(g.group, true)">全开</button>
            <button @click="toggleGroup(g.group, false)">全关</button>
          </span>
        </template>
        <div v-for="c in g.cats" :key="c.key" class="cat-row" role="checkbox" :aria-checked="enabled.has(c.key)"
          tabindex="0" @click="toggleKind(c.key, !enabled.has(c.key))" @dblclick.prevent="soloKind(c.key)"
          @pointerdown="pressStart(c.key)" @pointerup="pressEnd" @pointerleave="pressEnd"
          @keydown.enter="toggleKind(c.key, !enabled.has(c.key))">
          <n-checkbox :checked="enabled.has(c.key)" class="no-pointer" />
          <span class="dot" :style="{ background: c.color }" />
          <component :is="c.icon" :size="16" />
          <span class="cat-name">{{ c.nameZh }}</span>
          <span class="cat-num">{{ doneByKind.get(c.key) || 0 }}/{{ countByKind.get(c.key) || 0 }}</span>
        </div>
      </n-collapse-item>
    </n-collapse>
    <n-popconfirm @positive-click="progress.clearCompleted(); emit('change')">
      <template #trigger>
        <n-button type="error" ghost block class="touch-btn clear-done"><template #icon><Trash2 :size="16" /></template>清除全部完成状态</n-button>
      </template>
      确定清除所有已完成标记？建议先在工具里导出进度备份。
    </n-popconfirm>
  </div>
</template>

<style scoped>
.filter-panel { display: grid; gap: 12px; padding: 14px; }
.preset-row { display: flex; background: rgba(255,255,255,.08); border-radius: 12px; padding: 3px; }
.preset-row button { flex: 1; border: 0; background: none; color: var(--muted); min-height: 44px; border-radius: 9px; cursor: pointer; font-size: 14px; }
.preset-row button.on { background: var(--pink); color: #fff; font-weight: 800; }
.common-row { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }
.common-label { color: var(--muted); font-size: 13px; }
.common-chip { border: 1px solid var(--accent); color: var(--text); background: rgba(255,255,255,.05);
  border-radius: 99px; padding: 8px 13px; min-height: 40px; cursor: pointer; font-size: 13px; }
.common-chip.on { background: var(--accent); color: #18051f; font-weight: 800; }
.hint { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.5; }
.row.between span { display: inline-flex; gap: 6px; align-items: center; }
.row { display: flex; gap: 8px; }
.btns { flex-wrap: wrap; }
.between { justify-content: space-between; align-items: center; min-height: 44px; }
.status { display: flex; }
.status :deep(.n-radio-button) { flex: 1; text-align: center; min-height: 44px; line-height: 42px; }
.group-head { font-weight: 800; display: flex; gap: 8px; align-items: baseline; }
.group-head small { color: var(--muted); font-weight: 500; }
.group-actions button { background: none; border: 0; color: var(--cyan); cursor: pointer; min-height: 36px; padding: 0 6px; font-size: 13px; }
.cat-row { display: flex; align-items: center; gap: 9px; min-height: 46px; padding: 4px 6px; border-radius: 10px; cursor: pointer; }
.no-pointer { pointer-events: none; }
.cat-row:hover { background: rgba(255,255,255,.05); }
.dot { width: 11px; height: 11px; border-radius: 50%; flex: none; box-shadow: 0 0 8px currentColor; }
.cat-name { flex: 1; }
.cat-num { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.clear-done { margin-top: 4px; }
</style>
