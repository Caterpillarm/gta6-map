<script setup lang="ts">
import { computed } from 'vue';

// 首页大类卡片的原创霓虹场景图（纯 SVG，无官方素材）：按大类换天际线/海浪/山地等剪影。
const props = defineProps<{ group: string; color: string }>();
const scene = computed(() => {
  switch (props.group) {
    case '收藏': case '收藏卡': return 'sun';
    case '餐饮': case '服装': return 'street';
    case '活动': return 'waves';
    case '差事': case '武装国度': return 'city';
    case '载具与服务': return 'road';
    case '任务': return 'mountain';
    default: return 'palm';
  }
});
const uid = computed(() => `ga-${props.group}`);
</script>

<template>
  <svg class="group-art" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient :id="uid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2b0a4a" />
        <stop offset=".55" :stop-color="color" />
        <stop offset="1" stop-color="#ff8a3d" />
      </linearGradient>
    </defs>
    <rect width="320" height="120" :fill="`url(#${uid})`" opacity=".92" />
    <circle cx="248" cy="42" r="26" fill="#ffe66d" opacity=".9" />
    <g v-if="scene === 'sun'" fill="#160826">
      <rect y="92" width="320" height="28" />
      <path d="M20 92 V58 h34 v34 Z M66 92 V44 h28 v48 Z M210 92 V52 h36 v40 Z M258 92 V66 h30 v26 Z" />
    </g>
    <g v-else-if="scene === 'city' || scene === 'street'" fill="#160826">
      <path d="M0 120 V64 h38 V40 h30 v24 h22 V30 h34 v90 Z M150 120 V52 h30 V36 h28 v84 Z M224 120 V58 h34 V44 h28 v76 Z" />
      <g fill="#ffd60a">
        <rect x="48" y="52" width="7" height="9" /><rect x="104" y="44" width="7" height="9" />
        <rect x="162" y="64" width="7" height="9" /><rect x="238" y="70" width="7" height="9" />
        <rect x="292" y="58" width="7" height="9" />
      </g>
    </g>
    <g v-else-if="scene === 'waves'">
      <path d="M0 84 Q40 66 80 84 T160 84 T240 84 T320 84 V120 H0 Z" fill="#0b2a4a" opacity=".9" />
      <path d="M0 98 Q40 84 80 98 T160 98 T240 98 T320 98 V120 H0 Z" fill="#071426" />
      <path d="M52 84 l16-26 4 26 Z" fill="#fff" opacity=".9" />
    </g>
    <g v-else-if="scene === 'road'">
      <path d="M0 120 L128 74 h64 L320 120 Z" fill="#160826" />
      <path d="M156 120 L158 78 h5 L168 120 Z" fill="#ffe66d" />
      <path d="M0 84 h320 v6 H0 Z" fill="#160826" opacity=".65" />
    </g>
    <g v-else-if="scene === 'mountain'" fill="#160826">
      <path d="M0 120 L84 38 L138 88 L196 26 L320 120 Z" />
      <path d="M196 26 L214 48 L196 42 L180 50 Z" fill="#fff" opacity=".85" />
    </g>
    <g v-else stroke="#160826" stroke-width="7" fill="none" stroke-linecap="round">
      <path d="M58 120 C64 88 74 70 92 56" /><path d="M92 56 C72 42 52 42 38 52" />
      <path d="M92 56 C86 36 72 26 56 26" /><path d="M92 56 C108 40 126 36 140 42" />
      <path d="M262 120 C256 92 248 76 234 64" /><path d="M234 64 C252 50 270 50 282 58" />
      <path d="M234 64 C238 46 250 38 264 38" />
    </g>
    <rect y="112" width="320" height="8" fill="#0a0416" opacity=".55" />
  </svg>
</template>

<style scoped>
.group-art { width: 100%; height: 92px; display: block; border-radius: 12px; }
</style>
