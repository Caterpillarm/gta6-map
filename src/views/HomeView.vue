<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Motion } from 'motion-v';
import { NButton, NProgress, NSkeleton } from 'naive-ui';
import { Map as MapIcon, Search, ListChecks, MapPinPlus, Ruler, Download, Sun, Moon, Sparkles, ChevronRight, Trophy } from '@lucide/vue';
import { useDataStore } from '@/stores/data';
import { useProgressStore } from '@/stores/progress';
import { CATEGORIES, GROUPS, REGIONS } from '@/data/categories';
import { titleZh, areaZh } from '@/data/zh';
import GroupArt from '@/components/GroupArt.vue';
import PointArt from '@/components/PointArt.vue';

const router = useRouter();
const data = useDataStore();
const progress = useProgressStore();
const parallax = ref({ x: 0, y: 0 });

onMounted(() => data.load());

const total = computed(() => data.points.length);
const collectibleTotal = computed(() => data.points.filter((p) => CATEGORIES.find((c) => c.key === p.k)?.collectible).length);
const doneCount = computed(() => progress.state.completed.length);
const pct = computed(() => (collectibleTotal.value ? Math.round((doneCount.value / collectibleTotal.value) * 1000) / 10 : 0));
const groupCards = computed(() => GROUPS.map((g) => {
  const cats = CATEGORIES.filter((c) => c.group === g);
  const count = cats.reduce((s, c) => s + (data.countByKind.get(c.key) || 0), 0);
  return { group: g, count, cats: cats.slice(0, 4), color: cats[0]?.color || '#ff2e88' };
}));
const recentPoints = computed(() => progress.state.recent.map((r) => data.byId.get(r.id)).filter(Boolean).slice(0, 5));
const recommend = computed(() => {
  const done = progress.completedSet;
  return data.points.filter((p) => ['flamingo', 'card', 'package', 'vehicle', 'easteregg'].includes(p.k) && !done.has(p.id)).slice(0, 5);
});
function onMouse(e: MouseEvent) {
  parallax.value = { x: (e.clientX / window.innerWidth - 0.5) * 18, y: (e.clientY / window.innerHeight - 0.5) * 12 };
}
const features = [
  { icon: Search, title: '全中文看得懂', desc: '中文标题、中文玩法说明、中文搜索，英文原文折叠在详情里' },
  { icon: ListChecks, title: '收集清单与路线', desc: '按分类/区域看进度，把要刷的点串成路线，下一最近顺路清' },
  { icon: MapPinPlus, title: '自定义标点', desc: '地图上点选新增自己的标记，可删可导出' },
  { icon: Ruler, title: '测距工具', desc: '多点测距，估算超跑与直升机耗时' },
  { icon: Sun, title: '昼夜底图', desc: '日间 / 夜间 / 高对比三档瓦片随时切换' },
  { icon: Download, title: '进度导入导出', desc: 'JSON 一键备份，换设备不丢进度' },
];
</script>

<template>
  <div class="home" @mousemove="onMouse">
    <!-- Hero：自绘霓虹落日场景（原创 SVG，无官方图） -->
    <header class="hero">
      <div class="sky" :style="{ transform: `translate(${-parallax.x * 0.4}px, ${-parallax.y * 0.4}px)` }">
        <div class="sun" />
        <div class="grid-floor" />
        <svg class="palms" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#22d3ee" stop-opacity=".55" /><stop offset="1" stop-color="#12071f" stop-opacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="300" width="1440" height="120" fill="url(#sea)" />
          <g fill="#0a0416">
            <path d="M0 420 V330 h70 v-38 h46 v38 h60 V300 h54 v130 Z" />
            <path d="M1080 420 V318 h64 v-52 h48 v52 h58 v-30 h52 v132 Z" />
            <path d="M1240 420 V340 h200 v80 Z" />
          </g>
          <g stroke="#0a0416" stroke-width="10" fill="none" stroke-linecap="round">
            <path d="M210 420 C220 340 236 300 268 262" /><path d="M268 262 C230 238 196 236 164 252" />
            <path d="M268 262 C252 226 224 208 190 206" /><path d="M268 262 C292 228 326 214 362 220" />
            <path d="M268 262 C306 244 340 248 368 268" />
            <path d="M1180 420 C1172 350 1158 314 1128 282" /><path d="M1128 282 C1164 258 1200 256 1232 272" />
            <path d="M1128 282 C1144 248 1172 232 1206 232" /><path d="M1128 282 C1096 252 1060 244 1028 254" />
          </g>
          <g fill="#ffd60a" opacity=".9">
            <rect x="86" y="346" width="8" height="10" /><rect x="112" y="366" width="8" height="10" />
            <rect x="1136" y="336" width="8" height="10" /><rect x="1164" y="360" width="8" height="10" />
            <rect x="1290" y="364" width="8" height="10" /><rect x="1330" y="386" width="8" height="10" />
          </g>
        </svg>
      </div>
      <nav class="topbar">
        <div class="brand"><span class="brand-pin" />列奥尼达全收集地图</div>
        <n-button type="primary" size="large" class="touch-btn" @click="router.push('/map')">
          <template #icon><MapIcon :size="18" /></template>打开地图
        </n-button>
      </nav>
      <div class="hero-inner" :style="{ transform: `translate(${parallax.x * 0.25}px, ${parallax.y * 0.25}px)` }">
        <Motion :initial="{ opacity: 0, y: 26 }" :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.7 }">
          <p class="kicker">LEONIDA · VICE CITY · 全收集互动地图</p>
          <h1 class="chrome-text">罪恶城不眠<br />收集不停</h1>
          <p class="sub">火烈鸟、收藏卡、隐藏包裹、出众载具……全部点位一张图查清，全中文说明带位置图。无需登录，进度存在你自己的浏览器里，边玩主机边用手机查。</p>
          <div class="hero-actions">
            <n-button type="primary" size="large" class="touch-btn big" @click="router.push('/map')">开始收集<ChevronRight :size="18" /></n-button>
            <n-button size="large" class="touch-btn big ghost" @click="router.push({ path: '/map', query: { panel: 'checklist' } })">
              <template #icon><Trophy :size="18" /></template>我的收集清单
            </n-button>
          </div>
        </Motion>
        <Motion :initial="{ opacity: 0, y: 30 }" :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.7, delay: 0.15 }">
          <div class="stats neon-card">
            <template v-if="data.loading && !total"><n-skeleton text :repeat="2" /></template>
            <template v-else>
              <div><strong>{{ total.toLocaleString() }}</strong><span>全部点位</span></div>
              <div><strong>{{ CATEGORIES.length }}</strong><span>分类</span></div>
              <div><strong>{{ doneCount }}</strong><span>我已完成</span></div>
              <div class="stat-progress">
                <span>收集进度 {{ pct }}%</span>
                <n-progress type="line" :percentage="pct" :height="10" color="#ff2e88" rail-color="rgba(255,255,255,.14)" />
              </div>
            </template>
          </div>
          <p v-if="data.error" class="data-error">{{ data.error }}</p>
        </Motion>
      </div>
      <div class="marquee" aria-hidden="true">
        <span v-for="n in 2" :key="n">火烈鸟 ✦ 收藏卡 ✦ 隐藏包裹 ✦ 出众载具 ✦ 随机事件 ✦ 陨石 ✦ 达布隆硬币 ✦ 飞车特技 ✦ WAiNK 扫描 ✦ 保险箱 ✦&nbsp;</span>
      </div>
    </header>

    <main class="sections">
      <section>
        <h2><Sparkles :size="22" />按大类探索</h2>
        <div class="cards">
          <Motion v-for="(g, i) in groupCards" :key="g.group" :initial="{ opacity: 0, y: 24 }"
            :while-in-view="{ opacity: 1, y: 0 }" :transition="{ duration: 0.45, delay: i * 0.04 }" :in-view-options="{ once: true }">
            <button class="cat-card neon-card" :style="{ '--accent': g.color }" @click="router.push({ path: '/map', query: { group: g.group } })">
              <GroupArt :group="g.group" :color="g.color" />
              <span class="cat-count">{{ g.count.toLocaleString() }} 点</span>
              <strong>{{ g.group }}</strong>
              <span class="cat-sub">{{ g.cats.map((c) => c.nameZh).join(' · ') }}</span>
            </button>
          </Motion>
        </div>
      </section>

      <section>
        <h2><MapIcon :size="22" />六大区域</h2>
        <div class="cards regions">
          <button v-for="(r, key) in REGIONS" :key="key" class="region-card neon-card"
            @click="router.push({ path: '/map', query: { region: key } })">
            <PointArt :x="r.center[0]" :y="r.center[1]" :height="92" :show-pin="false" :label="r.nameZh" />
            <strong>{{ r.nameZh }}</strong><span>{{ r.desc }}</span>
          </button>
        </div>
      </section>

      <section class="two-col">
        <div class="neon-card pad">
          <h2><ListChecks :size="22" />继续收集</h2>
          <template v-if="recentPoints.length">
            <p class="muted">最近完成</p>
            <button v-for="p in recentPoints" :key="p!.id" class="row-btn" @click="router.push({ path: '/map', query: { point: p!.id } })">
              <span>{{ titleZh(p!, data.seqById.get(p!.id)) }}</span><ChevronRight :size="16" />
            </button>
          </template>
          <p class="muted">推荐下一个目标</p>
          <button v-for="p in recommend" :key="p.id" class="row-btn" @click="router.push({ path: '/map', query: { point: p.id } })">
            <span>{{ titleZh(p, data.seqById.get(p.id)) }}<small>{{ areaZh(p) }}</small></span><ChevronRight :size="16" />
          </button>
          <p v-if="!recommend.length && !data.loading" class="muted">数据加载后这里会推荐未完成的热门收集品。</p>
        </div>
        <div class="neon-card pad">
          <h2><Moon :size="22" />好用在哪</h2>
          <div v-for="f in features" :key="f.title" class="feature">
            <component :is="f.icon" :size="20" /><div><strong>{{ f.title }}</strong><span>{{ f.desc }}</span></div>
          </div>
        </div>
      </section>
    </main>

    <footer>
      <p>非官方粉丝项目，与 Rockstar Games、Take-Two Interactive、游民星空无关。Grand Theft Auto、GTA VI、Vice City、Leonida 为其各自所有者的商标。</p>
      <p>点位与底图数据：Open GTA 6 Map（fbritoferreira）与 gtadb.org 社区，CC BY 4.0，署名见仓库 THIRD_PARTY_NOTICES。进度只存在本地浏览器。</p>
    </footer>
  </div>
</template>

<style scoped>
.home { min-height: 100%; background: radial-gradient(1200px 600px at 80% -10%, rgba(139,92,246,.35), transparent), var(--bg); }
.hero { position: relative; overflow: hidden; padding: calc(var(--safe-t) + 14px) 20px 0; }
.sky { position: absolute; inset: -30px; background: linear-gradient(180deg, #2b0a4a 0%, #6d1160 34%, #ff2e88 58%, #ff8a3d 72%, #1d0b33 100%); transition: transform .3s ease-out; }
.sun { position: absolute; left: 50%; top: 16%; width: min(46vw, 430px); aspect-ratio: 1; transform: translateX(-50%); border-radius: 50%;
  background: linear-gradient(180deg, #ffe66d, #ff8a3d 55%, #ff2e88);
  -webkit-mask-image: repeating-linear-gradient(180deg, #000 0 62%, transparent 62% 66%, #000 66% 78%, transparent 78% 84%, #000 84% 100%);
  mask-image: repeating-linear-gradient(180deg, #000 0 62%, transparent 62% 66%, #000 66% 78%, transparent 78% 84%, #000 84% 100%);
  box-shadow: 0 0 90px rgba(255,138,61,.65); animation: sun-pulse 5s ease-in-out infinite alternate; }
@keyframes sun-pulse { from { filter: brightness(1); } to { filter: brightness(1.12); } }
.grid-floor { position: absolute; left: -20%; right: -20%; bottom: -6%; height: 34%;
  background: linear-gradient(rgba(34,211,238,.5) 2px, transparent 2px), linear-gradient(90deg, rgba(34,211,238,.5) 2px, transparent 2px);
  background-size: 56px 34px; transform: perspective(420px) rotateX(64deg); transform-origin: bottom; opacity: .5; }
.palms { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 46%; }
.topbar { position: relative; z-index: 3; display: flex; justify-content: space-between; align-items: center; max-width: 1180px; margin: 0 auto; }
.brand { display: flex; gap: 10px; align-items: center; font-weight: 800; letter-spacing: .04em; text-shadow: 0 2px 12px rgba(0,0,0,.5); }
.brand-pin { width: 20px; height: 20px; border-radius: 50% 50% 50% 4px; transform: rotate(-45deg); background: linear-gradient(135deg, var(--pink), var(--orange)); border: 2px solid #fff; }
.hero-inner { position: relative; z-index: 2; max-width: 1180px; margin: 0 auto; padding: 7vh 0 30px; transition: transform .3s ease-out; }
.kicker { letter-spacing: .34em; font-size: 12px; font-weight: 700; color: #ffe3f1; text-shadow: 0 2px 10px rgba(0,0,0,.6); }
h1 { font-size: clamp(52px, 11vw, 118px); line-height: 1.02; margin: 10px 0 16px; font-weight: 900; letter-spacing: .01em; }
.sub { max-width: 620px; font-size: clamp(15px, 2.4vw, 18px); line-height: 1.7; color: #fff; text-shadow: 0 2px 12px rgba(0,0,0,.65); }
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin: 24px 0 30px; }
.big { min-height: 52px; padding: 0 26px; font-size: 16px; font-weight: 700; }
.ghost { background: rgba(18,7,31,.55); color: #fff; }
.stats { display: flex; gap: 26px; flex-wrap: wrap; align-items: center; padding: 18px 22px; max-width: 860px; backdrop-filter: blur(10px); background: rgba(18,7,31,.62); }
.stats strong { display: block; font-size: 30px; color: #fff; }
.stats span { color: var(--muted); font-size: 13px; }
.stat-progress { flex: 1; min-width: 180px; }
.data-error { color: #ffb4c8; }
.marquee { position: relative; z-index: 2; display: flex; white-space: nowrap; overflow: hidden; padding: 12px 0; font-weight: 800; letter-spacing: .14em; color: rgba(255,255,255,.85); border-top: 1px solid rgba(255,255,255,.18); }
.marquee span { animation: scroll-x 26s linear infinite; }
@keyframes scroll-x { to { transform: translateX(-100%); } }
.sections { max-width: 1180px; margin: 0 auto; padding: 34px 20px 10px; display: grid; gap: 40px; }
h2 { display: flex; align-items: center; gap: 10px; font-size: 24px; margin: 0 0 18px; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; }
.cat-card, .region-card { text-align: left; color: var(--text); padding: 14px; cursor: pointer; display: grid; gap: 6px; min-height: 112px; transition: transform .18s, border-color .18s; width: 100%; }
.cat-card:hover, .region-card:hover { transform: translateY(-3px); border-color: var(--accent, var(--pink)); }
.cat-card strong, .region-card strong { font-size: 20px; }
.cat-count { color: var(--accent); font-weight: 800; }
.cat-sub, .region-card span { color: var(--muted); font-size: 13px; line-height: 1.55; }
.region-card .en { color: var(--cyan); letter-spacing: .08em; font-size: 12px; text-transform: uppercase; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.pad { padding: 22px; }
.muted { color: var(--muted); margin: 14px 0 8px; }
.row-btn { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 10px; background: rgba(255,255,255,.05); color: var(--text); border: 1px solid rgba(255,255,255,.09); border-radius: 12px; padding: 12px 14px; margin-bottom: 8px; cursor: pointer; min-height: 48px; text-align: left; }
.row-btn small { display: block; color: var(--muted); margin-top: 2px; }
.feature { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
.feature:last-child { border-bottom: 0; }
.feature span { display: block; color: var(--muted); font-size: 13px; margin-top: 2px; line-height: 1.55; }
footer { max-width: 1180px; margin: 0 auto; padding: 26px 20px calc(var(--safe-b) + 34px); color: var(--muted); font-size: 13px; line-height: 1.7; }
@media (max-width: 720px) {
  .hero { padding-inline: 16px; }
  .hero-inner { padding-top: 5vh; }
  .stats { gap: 18px; }
  .stats strong { font-size: 24px; }
  .two-col { grid-template-columns: 1fr; }
  .cards { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
  .sections { padding-inline: 16px; }
}
</style>
