<script setup lang="ts">
import { computed, ref, watch } from 'vue';

// 位置实景图：用 CC BY 底图瓦片按坐标裁切放大（z5 原生瓦片，256px = 8 地图单位），
// 带定位针；瓦片全失败时降级为霓虹渐变 + 类别字形，不空白。
const props = withDefaults(defineProps<{
  x: number; y: number; tileStyle?: 'day' | 'night' | 'contrast';
  glyph?: string; color?: string; label?: string; height?: number; showPin?: boolean;
}>(), { tileStyle: 'day', glyph: '点', color: '#ff2e88', label: '', height: 210, showPin: true });

const Z = 5;
const SCALE = 32; // px / 地图单位（z5）
const failed = ref(0);
watch(() => [props.x, props.y, props.tileStyle], () => { failed.value = 0; });

const tiles = computed(() => {
  const style = props.tileStyle === 'night' ? 'night' : 'day';
  const cx = props.x * SCALE;
  const cy = props.y * SCALE;
  const tx0 = Math.floor(cx / 256);
  const ty0 = Math.floor(cy / 256);
  const out: { key: string; src: string; left: number; top: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = tx0 + dx;
      const ty = ty0 + dy;
      out.push({
        key: `${tx}-${ty}`,
        src: `https://gta6.fbritoferreira.com/tiles/${style}/${Z}/${Z},${ty},${tx}.webp`,
        left: tx * 256 - cx,
        top: ty * 256 - cy,
      });
    }
  }
  return out;
});
const allFailed = computed(() => failed.value >= tiles.value.length);
</script>

<template>
  <div class="point-art" :style="{ height: `${height}px`, '--accent': color }" role="img"
    :aria-label="label ? `${label}位置图` : '点位位置图'">
    <template v-if="!allFailed">
      <img v-for="t in tiles" :key="t.key" :src="t.src" alt="" draggable="false" loading="eager"
        :style="{ left: `calc(50% + ${t.left}px)`, top: `calc(50% + ${t.top}px)` }"
        @error="failed++" />
    </template>
    <div v-else class="fallback">
      <span class="fallback-glyph">{{ glyph }}</span>
      <span>底图暂时加载不出来，点位位置不受影响</span>
    </div>
    <div class="vignette" />
    <div v-if="showPin" class="pin" aria-hidden="true"><span>{{ glyph }}</span></div>
    <div v-if="label" class="art-label">{{ label }}</div>
    <div class="art-credit">底图 © Open GTA 6 Map · CC BY 4.0</div>
  </div>
</template>

<style scoped>
.point-art { position: relative; overflow: hidden; border-radius: 16px; background: linear-gradient(160deg, #2b0a4a, #123a5c); border: 1px solid var(--line); flex: none; }
.point-art img { position: absolute; width: 256px; height: 256px; max-width: none; user-select: none; }
.vignette { position: absolute; inset: 0; background: radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(10,4,22,.55)); pointer-events: none; }
.pin { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -38px 0 0 -20px;
  border-radius: 50% 50% 50% 6px; transform: rotate(-45deg); background: var(--accent);
  border: 2.5px solid #fff; box-shadow: 0 8px 22px rgba(0,0,0,.55), 0 0 0 7px color-mix(in srgb, var(--accent) 32%, transparent);
  display: flex; align-items: center; justify-content: center; animation: pin-bob 1.1s ease-in-out infinite alternate; }
.pin span { transform: rotate(45deg); color: #fff; font-weight: 900; font-size: 16px; text-shadow: 0 1px 4px rgba(0,0,0,.5); }
@keyframes pin-bob { from { translate: 0 0; } to { translate: 0 -5px; } }
@media (prefers-reduced-motion: reduce) { .pin { animation: none; } }
.art-label { position: absolute; left: 12px; top: 12px; background: rgba(18,7,31,.82); color: #fff;
  border: 1px solid var(--line); border-radius: 99px; padding: 6px 12px; font-size: 13px; font-weight: 700; backdrop-filter: blur(6px); }
.art-credit { position: absolute; right: 10px; bottom: 8px; color: rgba(255,255,255,.75); font-size: 10px; text-shadow: 0 1px 4px rgba(0,0,0,.8); }
.fallback { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  background: linear-gradient(150deg, #3b0f63, #ff2e88 58%, #ff8a3d); color: #fff; font-size: 13px; padding: 16px; text-align: center; }
.fallback-glyph { width: 64px; height: 64px; border-radius: 20px; background: rgba(18,7,31,.55); border: 2px solid rgba(255,255,255,.7);
  display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 900; }
</style>
