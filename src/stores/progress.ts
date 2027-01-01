import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { CustomPin, StatusFilter, TileStyle } from '@/data/types';

// 本地持久化（无需登录）：完成/收藏/自定义标点/设置存 localStorage，带版本号便于迁移。
const KEY = 'leonida-map-v1';
const VERSION = 1;

interface Persisted {
  version: number;
  completed: string[];
  favorites: string[];
  customPins: CustomPin[];
  recent: { id: string; at: number }[];
  settings: {
    tileStyle: TileStyle;
    showNames: boolean;
    statusFilter: StatusFilter;
    enabledKinds: string[] | null; // null = 全部开启
    onlyCollectible: boolean;
  };
}

function defaults(): Persisted {
  return {
    version: VERSION, completed: [], favorites: [], customPins: [], recent: [],
    settings: { tileStyle: 'day', showNames: true, statusFilter: 'all', enabledKinds: null, onlyCollectible: false },
  };
}
function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw) as Persisted;
    if (data.version !== VERSION) return { ...defaults(), ...data, version: VERSION, settings: { ...defaults().settings, ...data.settings } };
    return { ...defaults(), ...data, settings: { ...defaults().settings, ...data.settings } };
  } catch { return defaults(); }
}

export const useProgressStore = defineStore('progress', () => {
  const state = ref<Persisted>(load());
  watch(state, (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 存储满时静默 */ } }, { deep: true });

  const completedSet = computed(() => new Set(state.value.completed));
  const favoriteSet = computed(() => new Set(state.value.favorites));
  const isDone = (id: string) => completedSet.value.has(id);
  const isFav = (id: string) => favoriteSet.value.has(id);

  function toggleDone(id: string) {
    const i = state.value.completed.indexOf(id);
    if (i >= 0) state.value.completed.splice(i, 1);
    else {
      state.value.completed.push(id);
      state.value.recent = [{ id, at: Date.now() }, ...state.value.recent.filter((r) => r.id !== id)].slice(0, 30);
    }
  }
  function toggleFav(id: string) {
    const i = state.value.favorites.indexOf(id);
    if (i >= 0) state.value.favorites.splice(i, 1); else state.value.favorites.push(id);
  }
  function clearCompleted() { state.value.completed = []; state.value.recent = []; }
  function addPin(pin: CustomPin) { state.value.customPins.push(pin); }
  function removePin(id: string) { state.value.customPins = state.value.customPins.filter((p) => p.id !== id); }

  function exportJson(): string {
    return JSON.stringify({ app: 'leonida-map', exportedAt: new Date().toISOString(), ...state.value }, null, 2);
  }
  function importJson(text: string): { ok: boolean; msg: string } {
    try {
      const data = JSON.parse(text) as Persisted;
      if (!Array.isArray(data.completed) || !Array.isArray(data.customPins)) return { ok: false, msg: '文件格式不对：缺少 completed / customPins' };
      state.value = { ...defaults(), ...data, version: VERSION, settings: { ...defaults().settings, ...(data.settings || {}) } };
      return { ok: true, msg: `导入成功：完成 ${state.value.completed.length} 个，自定义标点 ${state.value.customPins.length} 个` };
    } catch { return { ok: false, msg: 'JSON 解析失败' }; }
  }

  return { state, completedSet, favoriteSet, isDone, isFav, toggleDone, toggleFav, clearCompleted, addPin, removePin, exportJson, importJson };
});
