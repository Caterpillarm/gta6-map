<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { NButton, NTag, NInput, useMessage } from 'naive-ui';
import { Check, Star, Link2, ExternalLink, MapPin, Navigation, Route, NotebookPen, Eye, EyeOff } from '@lucide/vue';
import { CATEGORY_MAP, FALLBACK_CATEGORY } from '@/data/categories';
import { CATEGORY_GUIDE, KIND_GLYPH, titleZh, areaZh, subtypeZh, translateDesc } from '@/data/zh';
import { useDataStore } from '@/stores/data';
import { useProgressStore } from '@/stores/progress';
import PointArt from '@/components/PointArt.vue';
import type { MapPoint } from '@/data/types';

const props = defineProps<{ point: MapPoint; nearby: MapPoint[] }>();
const emit = defineEmits<{ (e: 'changed'): void; (e: 'pick', p: MapPoint): void }>();
const data = useDataStore();
const progress = useProgressStore();
const message = useMessage();
const cat = computed(() => CATEGORY_MAP.get(props.point.k) || FALLBACK_CATEGORY);
const guide = computed(() => CATEGORY_GUIDE[props.point.k]);
const done = computed(() => progress.isDone(props.point.id));
const fav = computed(() => progress.isFav(props.point.id));
const inRoute = computed(() => progress.state.route.includes(props.point.id));
const title = computed(() => titleZh(props.point, data.seqById.get(props.point.id)));
const area = computed(() => areaZh(props.point));
const subtype = computed(() => subtypeZh(props.point));
const translated = computed(() => (props.point.d ? translateDesc(props.point.d) : null));
const sourceName = computed(() => props.point.s === 'gtadb-cn' ? 'gtadb.org 社区（CC BY 4.0）' : 'Open GTA 6 Map（CC BY 4.0）');
const spoilerFree = computed(() => progress.state.settings.spoilerFree);
const revealed = ref(false);
const showEnglish = ref(false);
const note = ref('');
watch(() => props.point.id, (id) => {
  revealed.value = false;
  showEnglish.value = false;
  note.value = progress.state.notes[id] || '';
}, { immediate: true });

function distText(p: MapPoint): string {
  const m = Math.hypot(p.x - props.point.x, p.y - props.point.y) * 32;
  return m < 1000 ? `${Math.round(m)} 米` : `${(m / 1000).toFixed(1)} 公里`;
}
async function copyLink() {
  const url = `${location.origin}${location.pathname}#/map?point=${encodeURIComponent(props.point.id)}`;
  try { await navigator.clipboard.writeText(url); message.success('分享链接已复制'); }
  catch { message.info(url); }
}
function toggleDone() { progress.toggleDone(props.point.id); emit('changed'); }
function toggleFav() { progress.toggleFav(props.point.id); emit('changed'); }
function toggleRoute() {
  progress.toggleRoute(props.point.id);
  message.success(inRoute.value ? '已加入路线，在工具里按顺序刷' : '已移出路线');
  emit('changed');
}
function nextNearest() {
  const next = props.nearby.find((p) => !progress.isDone(p.id));
  if (next) emit('pick', next);
  else message.info('附近没有未完成的点了');
}
function saveNote() {
  progress.setNote(props.point.id, note.value);
  message.success(note.value.trim() ? '备忘已保存到本地' : '备忘已清空');
}
</script>

<template>
  <div class="detail">
    <PointArt :x="point.x" :y="point.y" :tile-style="progress.state.settings.tileStyle"
      :glyph="KIND_GLYPH[point.k] || '点'" :color="cat.color" :label="`${cat.group} · ${cat.nameZh}`" :height="215" />

    <div class="head">
      <span class="icon-wrap" :style="{ background: cat.color }"><component :is="cat.icon" :size="22" /></span>
      <div class="head-text">
        <h3>{{ title }}</h3>
        <p v-if="!spoilerFree || revealed" class="en">{{ point.n }}</p>
        <p v-else class="en">英文原名已按防剧透隐藏</p>
      </div>
    </div>

    <div class="tags">
      <n-tag :bordered="false" type="primary">{{ cat.group }} · {{ cat.nameZh }}</n-tag>
      <n-tag v-if="subtype && subtype !== cat.nameZh" :bordered="false">{{ subtype }}</n-tag>
      <n-tag v-if="area" :bordered="false">{{ area }}</n-tag>
      <n-tag v-if="point.e === 'ultimate'" :bordered="false" type="warning">终极版内容</n-tag>
      <n-tag v-if="done" :bordered="false" type="success">已完成</n-tag>
      <n-tag v-if="inRoute" :bordered="false" type="info">在路线中</n-tag>
    </div>

    <section v-if="guide" class="guide">
      <h4>这是什么</h4><p>{{ guide.what }}</p>
      <h4>到那儿干什么</h4><p>{{ guide.how }}</p>
      <h4>要什么工具/条件</h4><p>{{ guide.need }}</p>
    </section>

    <section v-if="translated" class="desc-box">
      <div class="desc-head">
        <strong>位置与说明（中文）</strong>
        <button v-if="spoilerFree" class="mini-btn" @click="revealed = !revealed">
          <component :is="revealed ? EyeOff : Eye" :size="15" />{{ revealed ? '隐藏' : '防剧透，点击显示' }}
        </button>
      </div>
      <p v-if="!spoilerFree || revealed" class="desc-zh">{{ translated.zh }}</p>
      <p v-else class="desc-zh muted">已按防剧透隐藏，点上面按钮显示。</p>
      <template v-if="!spoilerFree || revealed">
        <button class="mini-btn" @click="showEnglish = !showEnglish">
          {{ showEnglish ? '收起英文原文' : '查看英文原文（开放数据）' }}
        </button>
        <p v-if="showEnglish" class="desc-en">{{ point.d }}</p>
      </template>
    </section>

    <div class="actions">
      <n-button type="primary" size="large" class="touch-btn" @click="toggleDone">
        <template #icon><Check :size="18" /></template>{{ done ? '取消完成' : '标记完成' }}
      </n-button>
      <n-button size="large" class="touch-btn" @click="nextNearest">
        <template #icon><Navigation :size="18" /></template>下一最近
      </n-button>
      <n-button size="large" class="touch-btn" :type="fav ? 'warning' : 'default'" @click="toggleFav">
        <template #icon><Star :size="18" /></template>{{ fav ? '已收藏' : '收藏' }}
      </n-button>
      <n-button size="large" class="touch-btn" :type="inRoute ? 'info' : 'default'" @click="toggleRoute">
        <template #icon><Route :size="18" /></template>{{ inRoute ? '已在路线' : '加入路线' }}
      </n-button>
      <n-button size="large" class="touch-btn" @click="copyLink"><template #icon><Link2 :size="18" /></template>复制链接</n-button>
      <a class="gamersky touch-btn" href="https://www.gamersky.com/tools/map/?ref=bzt&mapId=261&gsGameId=390549" target="_blank" rel="noopener noreferrer">
        去游民看图文攻略<ExternalLink :size="14" />
      </a>
    </div>

    <section v-if="nearby.length" class="nearby">
      <h4>附近未完成（顺路一起刷）</h4>
      <button v-for="p in nearby" :key="p.id" class="nearby-row" @click="emit('pick', p)">
        <span class="dot" :style="{ background: CATEGORY_MAP.get(p.k)?.color }" />
        <span class="nearby-main">
          <strong>{{ titleZh(p, data.seqById.get(p.id)) }}</strong>
          <small>{{ CATEGORY_MAP.get(p.k)?.nameZh }} · {{ areaZh(p) }}</small>
        </span>
        <span class="nearby-dist">{{ distText(p) }}</span>
      </button>
    </section>

    <section class="note-box">
      <h4><NotebookPen :size="16" />私人备忘（只存本地）</h4>
      <n-input v-model:value="note" type="textarea" placeholder="比如：屋顶要从后巷梯子上去"
        :autosize="{ minRows: 2, maxRows: 4 }" />
      <n-button class="touch-btn" @click="saveNote">保存备忘</n-button>
    </section>

    <p class="coords"><MapPin :size="15" />地图坐标 x {{ point.x }} · y {{ point.y }}<span>来源：{{ sourceName }}</span></p>
  </div>
</template>

<style scoped>
.detail { display: grid; gap: 14px; padding: 16px; }
.head { display: flex; gap: 14px; align-items: center; }
.icon-wrap { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #18051f; flex: none; }
.head-text { min-width: 0; }
h3 { margin: 0; font-size: 21px; line-height: 1.3; word-break: break-word; }
.en { margin: 3px 0 0; color: var(--muted); font-size: 13px; word-break: break-word; }
.tags { display: flex; gap: 8px; flex-wrap: wrap; }
.guide, .desc-box, .note-box { background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.09); border-radius: 14px; padding: 14px; display: grid; gap: 6px; }
.guide h4, .nearby h4, .note-box h4 { margin: 6px 0 0; font-size: 14px; color: #ffb4c8; display: flex; gap: 6px; align-items: center; }
.guide h4:first-child { margin-top: 0; }
.guide p { margin: 0; line-height: 1.65; }
.desc-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.desc-zh { margin: 0; line-height: 1.7; }
.desc-en { margin: 0; line-height: 1.6; color: var(--muted); font-size: 13px; }
.muted { color: var(--muted); }
.mini-btn { display: inline-flex; gap: 5px; align-items: center; background: rgba(255,46,136,.14); color: #ffb4c8;
  border: 1px solid var(--line); border-radius: 99px; padding: 7px 12px; min-height: 36px; cursor: pointer; font-size: 13px; justify-self: start; }
.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.gamersky { display: flex; gap: 6px; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 12px; padding: 0 12px; }
.nearby { display: grid; gap: 8px; }
.nearby-row { width: 100%; display: flex; align-items: center; gap: 10px; text-align: left; background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.09); color: var(--text); border-radius: 12px; padding: 10px 12px; min-height: 52px; cursor: pointer; }
.dot { width: 11px; height: 11px; border-radius: 50%; flex: none; }
.nearby-main { flex: 1; min-width: 0; }
.nearby-main strong, .nearby-main small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nearby-main small { color: var(--muted); font-size: 12px; margin-top: 2px; }
.nearby-dist { color: var(--cyan); font-size: 13px; flex: none; }
.note-box :deep(.n-input) { font-size: 16px; }
.coords { margin: 0; color: var(--muted); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 13px; }
</style>
