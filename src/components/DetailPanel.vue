<script setup lang="ts">
import { computed } from 'vue';
import { NButton, NTag, useMessage } from 'naive-ui';
import { Check, Star, Link2, ExternalLink, MapPin, Navigation } from '@lucide/vue';
import { CATEGORY_MAP, FALLBACK_CATEGORY } from '@/data/categories';
import { useProgressStore } from '@/stores/progress';
import type { MapPoint } from '@/data/types';

const props = defineProps<{ point: MapPoint }>();
const emit = defineEmits<{ (e: 'changed'): void; (e: 'nearby', p: MapPoint): void }>();
const progress = useProgressStore();
const message = useMessage();
const cat = computed(() => CATEGORY_MAP.get(props.point.k) || FALLBACK_CATEGORY);
const done = computed(() => progress.isDone(props.point.id));
const fav = computed(() => progress.isFav(props.point.id));
const briefZh = computed(() => `${cat.value.nameZh}${props.point.az ? ` · ${props.point.az}` : ''}${props.point.t ? ` · ${props.point.t}` : ''}`);
const sourceName = computed(() => props.point.s === 'gtadb-cn' ? 'gtadb.org 社区（CC BY 4.0）' : 'Open GTA 6 Map（CC BY 4.0）');

async function copyLink() {
  const url = `${location.origin}${location.pathname}#/map?point=${encodeURIComponent(props.point.id)}`;
  try { await navigator.clipboard.writeText(url); message.success('分享链接已复制'); }
  catch { message.info(url); }
}
function toggleDone() { progress.toggleDone(props.point.id); emit('changed'); }
function toggleFav() { progress.toggleFav(props.point.id); emit('changed'); }
</script>

<template>
  <div class="detail">
    <div class="head">
      <span class="icon-wrap" :style="{ background: cat.color }"><component :is="cat.icon" :size="22" /></span>
      <div>
        <h3>{{ point.z || point.n }}</h3>
        <p v-if="point.z" class="en">{{ point.n }}</p>
      </div>
    </div>
    <div class="tags">
      <n-tag :bordered="false" type="primary">{{ cat.group }} · {{ cat.nameZh }}</n-tag>
      <n-tag v-if="point.az || point.a" :bordered="false">{{ point.az || point.a }}</n-tag>
      <n-tag v-if="point.e === 'ultimate'" :bordered="false" type="warning">终极版内容</n-tag>
      <n-tag v-if="done" :bordered="false" type="success">已完成</n-tag>
    </div>
    <p class="brief">{{ briefZh }}</p>
    <p v-if="point.d" class="desc"><span>开放数据说明（英文）</span>{{ point.d }}</p>
    <p class="coords"><MapPin :size="15" />地图坐标 x {{ point.x }} · y {{ point.y }}<span>来源：{{ sourceName }}</span></p>
    <div class="actions">
      <n-button type="primary" size="large" class="touch-btn" @click="toggleDone">
        <template #icon><Check :size="18" /></template>{{ done ? '取消完成' : '标记完成' }}
      </n-button>
      <n-button size="large" class="touch-btn" :type="fav ? 'warning' : 'default'" @click="toggleFav">
        <template #icon><Star :size="18" /></template>{{ fav ? '已收藏' : '收藏' }}
      </n-button>
      <n-button size="large" class="touch-btn" @click="copyLink"><template #icon><Link2 :size="18" /></template>复制链接</n-button>
      <n-button size="large" class="touch-btn" @click="emit('nearby', point)"><template #icon><Navigation :size="18" /></template>附近未完成</n-button>
    </div>
    <a class="gamersky" href="https://www.gamersky.com/tools/map/?ref=bzt&mapId=261&gsGameId=390549" target="_blank" rel="noopener noreferrer">
      去游民星空看图文攻略<ExternalLink :size="14" />
    </a>
  </div>
</template>

<style scoped>
.detail { display: grid; gap: 14px; padding: 18px; }
.head { display: flex; gap: 14px; align-items: center; }
.icon-wrap { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #18051f; flex: none; }
h3 { margin: 0; font-size: 22px; line-height: 1.25; word-break: break-word; }
.en { margin: 3px 0 0; color: var(--muted); }
.tags { display: flex; gap: 8px; flex-wrap: wrap; }
.brief { margin: 0; color: #ffe3f1; }
.desc { margin: 0; line-height: 1.7; color: var(--text); background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.09); border-radius: 12px; padding: 12px 14px; }
.desc span { display: block; color: var(--muted); font-size: 12px; margin-bottom: 5px; }
.coords { margin: 0; color: var(--muted); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 13px; }
.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.gamersky { display: inline-flex; gap: 6px; align-items: center; min-height: 44px; }
</style>
