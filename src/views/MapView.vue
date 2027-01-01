<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import L from 'leaflet';
import { NButton, NDrawer, NDrawerContent, NModal, NInput, NSelect, NSkeleton, useMessage, NPopconfirm } from 'naive-ui';
import {
  ArrowLeft, SlidersHorizontal, Search, ListChecks, Wrench, Home, Plus, Minus, Sun, Moon, Contrast,
  MapPinPlus, Ruler, Download, Upload, X, LocateFixed, Star, Route, Trash2,
} from '@lucide/vue';
import FilterPanel from '@/components/FilterPanel.vue';
import SearchBox from '@/components/SearchBox.vue';
import DetailPanel from '@/components/DetailPanel.vue';
import ChecklistPanel from '@/components/ChecklistPanel.vue';
import { useDataStore } from '@/stores/data';
import { useProgressStore } from '@/stores/progress';
import { CATEGORIES, CATEGORY_MAP, FALLBACK_CATEGORY, REGIONS } from '@/data/categories';
import { titleZh, areaZh, KIND_GLYPH } from '@/data/zh';
import type { MapPoint, TileStyle } from '@/data/types';

const route = useRoute();
const router = useRouter();
const data = useDataStore();
const progress = useProgressStore();
const message = useMessage();

const mapEl = ref<HTMLElement | null>(null);
const isMobile = ref(window.innerWidth < 860);
const sidebarOpen = ref(!isMobile.value);
const filterDrawer = ref(false);
const checklistOpen = ref(false);
const toolsOpen = ref(false);
const mobileSearch = ref(false);
const selected = ref<MapPoint | null>(null);
const detailOpen = ref(false);
const visibleCount = ref(0);
const clustered = ref(false);
const tileBanner = ref('');
const mode = ref<'none' | 'pin' | 'measure'>('none');
const measureInfo = ref('');
const pinForm = ref({ name: '', kind: 'other', note: '', x: 0, y: 0 });
const pinModal = ref(false);
const importText = ref('');
const searchBoxRef = ref<InstanceType<typeof SearchBox> | null>(null);

let map: L.Map | null = null;
let tileLayer: L.TileLayer | null = null;
let markerLayer: L.LayerGroup | null = null;
let customLayer: L.LayerGroup | null = null;
let selectedMarker: L.Marker | null = null;
let measureLayer: L.LayerGroup | null = null;
let measurePts: L.LatLng[] = [];
let redrawTimer: ReturnType<typeof setTimeout> | undefined;
let tileOk = false;
let tileErrors = 0;
let autoSwitched = false;

const TILE_URL = (style: 'day' | 'night') => `https://gta6.fbritoferreira.com/tiles/${style}/{z}/{z},{y},{x}.webp`;
const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const doneByKind = computed(() => {
  const m = new Map<string, number>();
  for (const id of progress.state.completed) { const p = data.byId.get(id); if (p) m.set(p.k, (m.get(p.k) || 0) + 1); }
  return m;
});
const favorites = computed(() => progress.state.favorites.map((id) => data.byId.get(id)).filter(Boolean) as MapPoint[]);
const routePoints = computed(() => progress.state.route.map((id) => data.byId.get(id)).filter(Boolean) as MapPoint[]);
const nearbyTodoList = computed(() => {
  if (!selected.value) return [];
  const c = selected.value;
  return data.points
    .filter((x) => x.id !== c.id && !progress.isDone(x.id))
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))
    .slice(0, 6);
});

// ---- 系统返回键逐层关闭覆盖层 ----
const layerStack: { name: string; close: () => void }[] = [];
function pushLayer(name: string, close: () => void) {
  if (layerStack.some((l) => l.name === name)) return;
  layerStack.push({ name, close });
  history.pushState({ layer: name }, '', location.href);
}
function popLayer(name: string) {
  const i = layerStack.findIndex((l) => l.name === name);
  if (i >= 0) layerStack.splice(i, 1);
}
function onPopState() {
  const top = layerStack.pop();
  if (top) top.close();
}
watch(detailOpen, (v) => v ? pushLayer('detail', () => { detailOpen.value = false; }) : popLayer('detail'));
watch(filterDrawer, (v) => v ? pushLayer('filter', () => { filterDrawer.value = false; }) : popLayer('filter'));
watch(checklistOpen, (v) => v ? pushLayer('checklist', () => { checklistOpen.value = false; }) : popLayer('checklist'));
watch(toolsOpen, (v) => v ? pushLayer('tools', () => { toolsOpen.value = false; }) : popLayer('tools'));
watch(mobileSearch, (v) => v ? pushLayer('search', () => { mobileSearch.value = false; }) : popLayer('search'));

function setTileStyle(style: TileStyle) {
  progress.state.settings.tileStyle = style;
  if (!map) return;
  const base = style === 'night' ? 'night' : 'day';
  if (tileLayer) map.removeLayer(tileLayer);
  tileOk = false; tileErrors = 0;
  tileLayer = L.tileLayer(TILE_URL(base), {
    tileSize: 256, minZoom: 1, maxZoom: 7, maxNativeZoom: 5, noWrap: true,
    bounds: L.latLngBounds([-832, 160], [-160, 832]),
    errorTileUrl: TRANSPARENT,
    attribution: '底图/数据 © Open GTA 6 Map & gtadb.org 社区 · CC BY 4.0',
  });
  tileLayer.on('tileload', (e) => { if ((e.tile as HTMLImageElement).src.includes('fbritoferreira')) { tileOk = true; tileBanner.value = ''; } });
  tileLayer.on('tileerror', () => {
    tileErrors++;
    if (!tileOk && tileErrors >= 4) {
      if (!autoSwitched) {
        autoSwitched = true;
        tileBanner.value = '当前底图源加载失败，已自动切换昼夜源重试；点位与筛选不受影响。';
        setTileStyle(style === 'night' ? 'day' : 'night');
      } else {
        tileBanner.value = '底图瓦片加载失败（网络或源站问题），点位仍可搜索、筛选与标记完成。';
      }
    }
  });
  tileLayer.addTo(map);
  const styleAtStart = style;
  setTimeout(() => {
    if (!tileOk && progress.state.settings.tileStyle === styleAtStart && !tileBanner.value) {
      tileBanner.value = '底图瓦片加载较慢或失败（网络或源站问题），点位仍可搜索、筛选与标记完成。';
    }
  }, 6000);
  mapEl.value?.classList.toggle('tile-night', style === 'night');
  mapEl.value?.classList.toggle('tile-contrast', style === 'contrast');
}

function filteredPoints(): MapPoint[] {
  const s = progress.state.settings;
  const enabled = s.enabledKinds ? new Set(s.enabledKinds) : null;
  return data.points.filter((p) => {
    if (enabled && !enabled.has(p.k)) return false;
    if (s.statusFilter === 'done' && !progress.isDone(p.id)) return false;
    if (s.statusFilter === 'todo' && progress.isDone(p.id)) return false;
    return true;
  });
}

function redraw() {
  if (!map || !markerLayer) return;
  clearTimeout(redrawTimer);
  redrawTimer = setTimeout(() => {
    if (!map || !markerLayer) return;
    const bounds = map.getBounds().pad(0.15);
    const zoom = map.getZoom();
    const pts = filteredPoints().filter((p) => bounds.contains([-p.y, p.x]));
    visibleCount.value = pts.length;
    markerLayer.clearLayers();
    const renderer = L.canvas({ padding: 0.5 });
    clustered.value = pts.length > 2200;
    if (clustered.value) {
      const cell = Math.max((bounds.getEast() - bounds.getWest()) / (isMobile.value ? 7 : 16), 4);
      const cells = new Map<string, { x: number; y: number; n: number }>();
      for (const p of pts) {
        const key = `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`;
        const c = cells.get(key) || { x: 0, y: 0, n: 0 };
        c.x += p.x; c.y += p.y; c.n++; cells.set(key, c);
      }
      for (const c of cells.values()) {
        const size = Math.min(40, 25 + Math.log10(c.n) * 6);
        const icon = L.divIcon({ className: '', html: `<div class="cluster-pin" style="width:${size}px;height:${size}px">${c.n}</div>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
        L.marker([-(c.y / c.n), c.x / c.n], { icon })
          .on('click', () => map?.flyTo([-(c.y / c.n), c.x / c.n], Math.min(zoom + 2, 7)))
          .addTo(markerLayer);
      }
    } else if (pts.length <= 700) {
      // 字形标记：一眼分清类别（火烈鸟=鸟、收藏卡=卡…）
      const showNames = progress.state.settings.showNames && zoom >= 5.5 && pts.length <= 160;
      for (const p of pts) {
        const cat = CATEGORY_MAP.get(p.k) || FALLBACK_CATEGORY;
        const done = progress.isDone(p.id);
        const size = zoom >= 5 ? 30 : 26;
        const icon = L.divIcon({
          className: '',
          html: `<div class="glyph-pin${done ? ' done' : ''}" style="width:${size}px;height:${size}px;background:${cat.color}">${done ? '✓' : (KIND_GLYPH[p.k] || '点')}</div>`,
          iconSize: [size, size], iconAnchor: [size / 2, size / 2],
        });
        const m = L.marker([-p.y, p.x], { icon });
        if (showNames) m.bindTooltip(titleZh(p, data.seqById.get(p.id)), { permanent: true, direction: 'top', offset: [0, -14], className: 'point-label' });
        m.on('click', () => openPoint(p, false));
        m.addTo(markerLayer);
      }
    } else {
      const showNames = progress.state.settings.showNames && zoom >= 5 && pts.length <= 260;
      for (const p of pts) {
        const cat = CATEGORY_MAP.get(p.k) || FALLBACK_CATEGORY;
        const done = progress.isDone(p.id);
        const m = L.circleMarker([-p.y, p.x], {
          renderer, radius: zoom >= 5 ? 7 : 5.5, color: '#ffffff', weight: done ? 1 : 1.6,
          fillColor: cat.color, fillOpacity: done ? 0.32 : 0.92, opacity: done ? 0.5 : 1,
        });
        if (showNames) m.bindTooltip(titleZh(p, data.seqById.get(p.id)), { permanent: true, direction: 'top', offset: [0, -8], className: 'point-label' });
        m.on('click', () => openPoint(p, false));
        m.addTo(markerLayer);
      }
    }
    drawCustomPins();
  }, 60);
}

function drawCustomPins() {
  if (!map || !customLayer) return;
  customLayer.clearLayers();
  for (const pin of progress.state.customPins) {
    const icon = L.divIcon({ className: '', html: '<div class="custom-pin"></div>', iconSize: [26, 26], iconAnchor: [13, 24] });
    L.marker([-pin.y, pin.x], { icon })
      .bindTooltip(`${pin.name}（自定义）`, { direction: 'top', className: 'point-label' })
      .on('click', () => message.info(`自定义标点：${pin.name}${pin.note ? ' — ' + pin.note : ''}`))
      .addTo(customLayer);
  }
}

function openPoint(p: MapPoint, fly = true) {
  selected.value = p;
  detailOpen.value = true;
  if (map) {
    if (selectedMarker) selectedMarker.remove();
    const icon = L.divIcon({ className: '', html: '<div class="selected-pin"></div>', iconSize: [34, 34], iconAnchor: [17, 32] });
    selectedMarker = L.marker([-p.y, p.x], { icon, zIndexOffset: 1000 }).addTo(map);
    if (fly) map.flyTo([-p.y, p.x], Math.max(map.getZoom(), 5), { duration: 0.7 });
  }
  router.replace({ path: '/map', query: { ...route.query, point: p.id } }).catch(() => {});
}
function pickNearby(p: MapPoint) {
  openPoint(p);
  message.success(`下一个：${titleZh(p, data.seqById.get(p.id))}`);
}

function onMapClick(e: L.LeafletMouseEvent) {
  if (mode.value === 'pin') {
    pinForm.value = { name: '', kind: 'other', note: '', x: Math.round(e.latlng.lng * 100) / 100, y: Math.round(-e.latlng.lat * 100) / 100 };
    pinModal.value = true;
  } else if (mode.value === 'measure' && map && measureLayer) {
    measurePts.push(e.latlng);
    L.circleMarker(e.latlng, { radius: 5, color: '#22d3ee', fillColor: '#22d3ee', fillOpacity: 1 }).addTo(measureLayer);
    if (measurePts.length > 1) L.polyline(measurePts, { color: '#22d3ee', weight: 3, dashArray: '6 6' }).addTo(measureLayer);
    let units = 0;
    for (let i = 1; i < measurePts.length; i++) units += Math.hypot(measurePts[i].lng - measurePts[i - 1].lng, measurePts[i].lat - measurePts[i - 1].lat);
    const meters = units * 32;
    measureInfo.value = measurePts.length < 2 ? '再点一个位置开始测距' :
      `距离 ${(meters / 1000).toFixed(2)} km · 超跑约 ${Math.round(meters / 55)} 秒 · 直升机约 ${Math.round(meters / 70)} 秒`;
  }
}
function setMode(m: 'none' | 'pin' | 'measure') {
  mode.value = mode.value === m ? 'none' : m;
  toolsOpen.value = false;
  if (mode.value === 'pin') message.info('点地图任意位置新增自定义标点');
  if (mode.value === 'measure') { measurePts = []; measureLayer?.clearLayers(); measureInfo.value = '点地图添加测距点'; }
  if (mode.value === 'none') { measureInfo.value = ''; measureLayer?.clearLayers(); }
}
function savePin() {
  if (!pinForm.value.name.trim()) { message.warning('给标点起个名字'); return; }
  progress.addPin({ id: `custom-${Date.now()}`, name: pinForm.value.name.trim(), kind: pinForm.value.kind, note: pinForm.value.note, x: pinForm.value.x, y: pinForm.value.y, createdAt: Date.now() });
  pinModal.value = false; mode.value = 'none'; drawCustomPins();
  message.success('自定义标点已保存到本地');
}
function exportProgress() {
  const blob = new Blob([progress.exportJson()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'leonida-progress.json'; a.click();
  URL.revokeObjectURL(a.href);
}
function importProgress() {
  const r = progress.importJson(importText.value);
  if (r.ok) { message.success(r.msg); importText.value = ''; redraw(); } else message.error(r.msg);
}
async function importFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f) { importText.value = await f.text(); importProgress(); }
}
function applyQuery() {
  const q = route.query;
  if (typeof q.group === 'string') {
    progress.state.settings.enabledKinds = CATEGORIES.filter((c) => c.group === q.group).map((c) => c.key);
  }
  if (typeof q.region === 'string' && REGIONS[q.region] && map) {
    const r = REGIONS[q.region];
    map.flyTo([-r.center[1], r.center[0]], r.zoom + 1);
  }
  if (q.panel === 'checklist') checklistOpen.value = true;
  if (typeof q.point === 'string') {
    const p = data.byId.get(q.point);
    if (p) openPoint(p);
    else if (data.points.length) message.warning('链接里的点位不存在或已更新');
  }
}
function onResize() {
  isMobile.value = window.innerWidth < 860;
  if (!isMobile.value) { filterDrawer.value = false; mobileSearch.value = false; }
  map?.invalidateSize();
}

onMounted(async () => {
  window.addEventListener('popstate', onPopState);
  window.addEventListener('resize', onResize);
  await nextTick();
  map = L.map(mapEl.value!, {
    crs: L.CRS.Simple, minZoom: 1, maxZoom: 7, zoomControl: false, attributionControl: true,
    maxBounds: L.latLngBounds([-900, 60], [-80, 900]), maxBoundsViscosity: 0.75,
    zoomSnap: 0.5, wheelPxPerZoomLevel: 90,
  });
  map.fitBounds(L.latLngBounds([-790, 165], [-205, 645]));
  setTileStyle(progress.state.settings.tileStyle);
  markerLayer = L.layerGroup().addTo(map);
  customLayer = L.layerGroup().addTo(map);
  measureLayer = L.layerGroup().addTo(map);
  map.on('moveend zoomend', redraw);
  map.on('click', onMapClick);
  await data.load();
  redraw();
  applyQuery();
});
onBeforeUnmount(() => {
  window.removeEventListener('popstate', onPopState);
  window.removeEventListener('resize', onResize);
  map?.remove();
});
watch(() => progress.state.settings, redraw, { deep: true });
</script>

<template>
  <div class="map-page">
    <header class="topbar">
      <n-button quaternary circle class="touch-btn" aria-label="回首页" @click="router.push('/')"><ArrowLeft :size="20" /></n-button>
      <strong class="title">列奥尼达全收集</strong>
      <div class="search-desktop"><SearchBox ref="searchBoxRef" @pick="(p) => openPoint(p)" /></div>
      <div class="tile-switch" role="group" aria-label="底图风格">
        <button :class="{ on: progress.state.settings.tileStyle === 'day' }" @click="setTileStyle('day')"><Sun :size="16" /><span>日间</span></button>
        <button :class="{ on: progress.state.settings.tileStyle === 'night' }" @click="setTileStyle('night')"><Moon :size="16" /><span>夜间</span></button>
        <button :class="{ on: progress.state.settings.tileStyle === 'contrast' }" @click="setTileStyle('contrast')"><Contrast :size="16" /><span>高对比</span></button>
      </div>
      <n-button v-if="!isMobile" class="touch-btn" @click="checklistOpen = true"><template #icon><ListChecks :size="17" /></template>收集清单</n-button>
      <n-button v-if="!isMobile" class="touch-btn" @click="toolsOpen = true"><template #icon><Wrench :size="17" /></template>工具</n-button>
    </header>

    <div class="body">
      <aside v-if="!isMobile && sidebarOpen" class="sidebar">
        <FilterPanel :count-by-kind="data.countByKind" :done-by-kind="doneByKind" @change="redraw" />
      </aside>
      <button v-if="!isMobile" class="collapse-btn touch-btn" @click="sidebarOpen = !sidebarOpen; nextTick(() => map?.invalidateSize())">
        <SlidersHorizontal :size="18" />{{ sidebarOpen ? '收起筛选' : '筛选' }}
      </button>

      <main class="map-wrap">
        <div ref="mapEl" class="map" :class="{ 'mode-active': mode !== 'none' }" data-testid="leaflet-map" />
        <div v-if="data.loading" class="overlay-card neon-card">
          <n-skeleton text :repeat="3" /><p>正在加载全部点位…{{ data.loadPct ? ` ${data.loadPct}%` : '' }}</p>
        </div>
        <div v-if="data.error" class="overlay-card neon-card error">{{ data.error }}
          <n-button type="primary" class="touch-btn" @click="data.load().then(redraw)">重试</n-button>
        </div>
        <div v-if="tileBanner" class="tile-banner" role="alert">{{ tileBanner }}
          <button aria-label="关闭提示" @click="tileBanner = ''"><X :size="16" /></button>
        </div>
        <div class="zoom-btns">
          <button class="touch-btn" aria-label="放大" @click="map?.zoomIn()"><Plus :size="20" /></button>
          <button class="touch-btn" aria-label="缩小" @click="map?.zoomOut()"><Minus :size="20" /></button>
          <button class="touch-btn" aria-label="回到全图" @click="map?.fitBounds(L.latLngBounds([-790, 165], [-205, 645]))"><LocateFixed :size="19" /></button>
        </div>
        <div class="preset-bar" role="group" aria-label="常用预设">
          <button :class="{ on: progress.state.settings.preset === 'collect' }" @click="progress.applyPreset('collect'); redraw()">只看收藏</button>
          <button :class="{ on: progress.state.settings.preset === 'todo' }" @click="progress.applyPreset('todo'); redraw()">只看未完成</button>
          <button :class="{ on: progress.state.settings.preset === 'all' }" @click="progress.applyPreset('all'); redraw()">全部</button>
        </div>
        <div class="count-chip" data-testid="visible-count">
          当前视图 {{ visibleCount.toLocaleString() }} 点{{ clustered ? ' · 已聚合，放大查看' : '' }} · 已完成 {{ progress.state.completed.length }}
        </div>
        <div v-if="mode !== 'none'" class="mode-chip">
          {{ mode === 'pin' ? '新增标点模式：点地图选位置' : measureInfo || '测距模式' }}
          <button class="touch-btn" @click="setMode(mode)">退出</button>
        </div>
        <div v-if="mobileSearch" class="mobile-search">
          <SearchBox @pick="(p) => { mobileSearch = false; openPoint(p); }" />
        </div>
      </main>
    </div>

    <nav v-if="isMobile" class="bottom-nav">
      <button @click="router.push('/')"><Home :size="21" />首页</button>
      <button @click="filterDrawer = true"><SlidersHorizontal :size="21" />筛选</button>
      <button @click="mobileSearch = !mobileSearch"><Search :size="21" />搜索</button>
      <button @click="checklistOpen = true"><ListChecks :size="21" />清单</button>
      <button @click="toolsOpen = true"><Wrench :size="21" />工具</button>
    </nav>

    <n-drawer v-model:show="filterDrawer" placement="left" width="86%" :max-width="360">
      <n-drawer-content title="分类筛选" closable>
        <FilterPanel :count-by-kind="data.countByKind" :done-by-kind="doneByKind" @change="redraw" />
      </n-drawer-content>
    </n-drawer>

    <n-drawer v-model:show="detailOpen" :placement="isMobile ? 'bottom' : 'right'" :width="isMobile ? undefined : 400"
      :height="isMobile ? '68%' : undefined" :trap-focus="false" :block-scroll="false">
      <n-drawer-content :title="selected ? (CATEGORY_MAP.get(selected.k)?.nameZh || '点位详情') : '点位详情'" closable>
        <DetailPanel v-if="selected" :point="selected" :nearby="nearbyTodoList" @changed="redraw" @pick="pickNearby" />
      </n-drawer-content>
    </n-drawer>

    <n-drawer v-model:show="checklistOpen" :placement="isMobile ? 'bottom' : 'right'" :width="isMobile ? undefined : 430"
      :height="isMobile ? '86%' : undefined">
      <n-drawer-content title="收集清单" closable>
        <ChecklistPanel @pick="(p) => { checklistOpen = false; openPoint(p); }" />
      </n-drawer-content>
    </n-drawer>

    <n-drawer v-model:show="toolsOpen" :placement="isMobile ? 'bottom' : 'right'" :width="isMobile ? undefined : 400"
      :height="isMobile ? '84%' : undefined">
      <n-drawer-content title="工具与本地数据" closable>
        <div class="tools">
          <n-button block size="large" class="touch-btn" @click="setMode('pin')"><template #icon><MapPinPlus :size="18" /></template>新增自定义标点</n-button>
          <n-button block size="large" class="touch-btn" @click="setMode('measure')"><template #icon><Ruler :size="18" /></template>测距</n-button>
          <h4><Star :size="17" />我的收藏（{{ favorites.length }}）</h4>
          <button v-for="p in favorites.slice(0, 30)" :key="p.id" class="fav-row" @click="toolsOpen = false; openPoint(p)">
            {{ titleZh(p, data.seqById.get(p.id)) }}<small>{{ areaZh(p) }}</small>
          </button>
          <p v-if="!favorites.length" class="muted">在点位详情里点「收藏」后会出现在这里。</p>
          <h4><Route :size="17" />我的路线（{{ routePoints.length }}）</h4>
          <p v-if="!routePoints.length" class="muted">在点位详情里点「加入路线」，把要刷的点串成一条路线，按顺序一个个清。</p>
          <div v-for="(p, i) in routePoints" :key="p.id" class="pin-row">
            <button class="fav-row" @click="toolsOpen = false; openPoint(p)">
              {{ i + 1 }}. {{ titleZh(p, data.seqById.get(p.id)) }}{{ progress.isDone(p.id) ? '（已完成）' : '' }}
              <small>{{ CATEGORY_MAP.get(p.k)?.nameZh }} · {{ areaZh(p) }}</small>
            </button>
            <n-button quaternary type="error" class="touch-btn" aria-label="移出路线" @click="progress.toggleRoute(p.id)"><Trash2 :size="16" /></n-button>
          </div>
          <n-button v-if="routePoints.length" ghost class="touch-btn" @click="progress.state.route = []">清空路线</n-button>
          <h4>自定义标点（{{ progress.state.customPins.length }}）</h4>
          <div v-for="pin in progress.state.customPins" :key="pin.id" class="pin-row">
            <button class="fav-row" @click="toolsOpen = false; map?.flyTo([-pin.y, pin.x], 5)">{{ pin.name }}<small>{{ pin.note || '' }}</small></button>
            <n-popconfirm @positive-click="progress.removePin(pin.id); drawCustomPins()">
              <template #trigger><n-button quaternary type="error" class="touch-btn">删</n-button></template>删除这个自定义标点？
            </n-popconfirm>
          </div>
          <h4>进度备份</h4>
          <n-button block size="large" class="touch-btn" @click="exportProgress"><template #icon><Download :size="18" /></template>导出进度 JSON</n-button>
          <label class="import-file touch-btn"><Upload :size="18" />从文件导入<input type="file" accept="application/json" hidden @change="importFile" /></label>
          <n-input v-model:value="importText" type="textarea" placeholder="或粘贴导出的 JSON 后点导入" :autosize="{ minRows: 3, maxRows: 6 }" />
          <n-button block size="large" type="primary" class="touch-btn" :disabled="!importText.trim()" @click="importProgress">导入粘贴的进度</n-button>
          <p class="muted">进度只存在本浏览器 localStorage，无需登录；清浏览器数据前记得导出。</p>
        </div>
      </n-drawer-content>
    </n-drawer>

    <n-modal v-model:show="pinModal" preset="card" title="新增自定义标点" style="width:min(440px,92vw)">
      <div class="pin-form">
        <n-input v-model:value="pinForm.name" size="large" placeholder="标点名称（必填）" />
        <n-select v-model:value="pinForm.kind" size="large"
          :options="CATEGORIES.map((c) => ({ label: `${c.group} · ${c.nameZh}`, value: c.key }))" />
        <n-input v-model:value="pinForm.note" size="large" placeholder="备注（可选）" />
        <p class="muted">坐标 x {{ pinForm.x }} · y {{ pinForm.y }}，只保存在本地。</p>
        <n-button type="primary" block size="large" class="touch-btn" @click="savePin">保存标点</n-button>
      </div>
    </n-modal>
  </div>
</template>

<style scoped>
.map-page { height: 100dvh; display: flex; flex-direction: column; background: var(--bg); }
.topbar { height: calc(56px + var(--safe-t)); padding: var(--safe-t) 12px 0; display: flex; align-items: center; gap: 10px; background: linear-gradient(90deg, #2b0a4a, #4a0e4e 55%, #123a5c); border-bottom: 1px solid var(--line); z-index: 1300; flex: none; }
.title { font-size: 17px; white-space: nowrap; }
.search-desktop { flex: 1; display: flex; justify-content: center; min-width: 0; }
.tile-switch { display: flex; background: rgba(255,255,255,.08); border-radius: 12px; padding: 3px; flex: none; }
.tile-switch button { display: flex; align-items: center; gap: 5px; border: 0; background: none; color: var(--muted); padding: 9px 11px; border-radius: 9px; cursor: pointer; min-height: 40px; font-size: 13px; }
.tile-switch button.on { background: var(--pink); color: #fff; font-weight: 700; }
.body { flex: 1; display: flex; min-height: 0; position: relative; }
.sidebar { width: 320px; flex: none; overflow-y: auto; background: var(--panel); border-right: 1px solid var(--line); }
.collapse-btn { position: absolute; left: 12px; bottom: 18px; z-index: 1100; display: flex; gap: 7px; align-items: center; background: rgba(18,7,31,.9); color: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 0 14px; cursor: pointer; }
.map-wrap { flex: 1; position: relative; min-width: 0; }
.map { position: absolute; inset: 0; }
.map.mode-active :deep(.leaflet-marker-pane), .map.mode-active :deep(.leaflet-overlay-pane) { pointer-events: none; }
.overlay-card { position: absolute; z-index: 1150; left: 50%; top: 18%; transform: translateX(-50%); width: min(420px, 90%); padding: 20px; display: grid; gap: 12px; background: rgba(26,10,48,.95); }
.tile-banner { position: absolute; z-index: 1160; top: 12px; left: 50%; transform: translateX(-50%); width: min(560px, 92%); background: rgba(90,10,40,.95); color: #ffe3f1; border: 1px solid var(--pink); border-radius: 14px; padding: 12px 14px; display: flex; gap: 10px; align-items: center; }
.tile-banner button { background: none; border: 0; color: #fff; min-width: 40px; min-height: 40px; cursor: pointer; }
.zoom-btns { position: absolute; right: 14px; bottom: 64px; z-index: 1100; display: grid; gap: 8px; }
.zoom-btns button { width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--line); background: rgba(18,7,31,.92); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.4); }
.preset-bar { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); z-index: 1110; display: flex;
  background: rgba(18,7,31,.9); border: 1px solid var(--line); border-radius: 99px; padding: 3px; backdrop-filter: blur(8px); }
.preset-bar button { border: 0; background: none; color: var(--muted); min-height: 42px; padding: 0 16px; border-radius: 99px; cursor: pointer; font-size: 14px; white-space: nowrap; }
.preset-bar button.on { background: var(--pink); color: #fff; font-weight: 800; }
.count-chip { position: absolute; left: 12px; top: 12px; z-index: 1100; background: rgba(18,7,31,.88); border: 1px solid var(--line); color: #fff; border-radius: 99px; padding: 9px 14px; font-size: 13px; backdrop-filter: blur(8px); max-width: calc(100% - 90px); }
.mode-chip { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 1120; background: rgba(18,7,31,.94); border: 1px solid var(--cyan); color: #fff; border-radius: 99px; padding: 6px 8px 6px 16px; display: flex; align-items: center; gap: 10px; white-space: nowrap; max-width: 94%; }
.mode-chip button { background: var(--pink); color: #fff; border: 0; border-radius: 99px; padding: 0 16px; cursor: pointer; }
.mobile-search { position: absolute; z-index: 1180; top: 10px; left: 10px; right: 10px; }
.bottom-nav { flex: none; display: flex; background: rgba(22,8,40,.98); border-top: 1px solid var(--line); padding-bottom: var(--safe-b); z-index: 1300; }
.bottom-nav button { flex: 1; min-height: 58px; background: none; border: 0; color: var(--text); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 12px; cursor: pointer; }
.bottom-nav button:active { color: var(--pink); }
.tools { display: grid; gap: 12px; padding: 16px; }
.tools h4 { display: flex; gap: 7px; align-items: center; margin: 10px 0 0; }
.fav-row { width: 100%; text-align: left; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.09); color: var(--text); border-radius: 12px; padding: 12px 14px; min-height: 48px; cursor: pointer; }
.fav-row small { display: block; color: var(--muted); margin-top: 2px; }
.pin-row { display: flex; gap: 8px; align-items: center; }
.import-file { display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px dashed var(--line); border-radius: 12px; cursor: pointer; min-height: 48px; }
.muted { color: var(--muted); line-height: 1.6; }
.pin-form { display: grid; gap: 12px; }
.pin-form :deep(.n-input) { font-size: 16px; }
@media (max-width: 859px) {
  .search-desktop { display: none; }
  .title { flex: 1; }
  .tile-switch button { padding: 8px; }
  .tile-switch button span { display: none; }
  .zoom-btns { bottom: 76px; right: 10px; }
  .count-chip { font-size: 12px; top: 64px; }
  .preset-bar button { padding: 0 13px; font-size: 13px; }
}
</style>
