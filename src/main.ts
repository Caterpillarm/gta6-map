import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHashHistory } from 'vue-router';
import App from './App.vue';
import HomeView from './views/HomeView.vue';
import MapView from './views/MapView.vue';
import 'leaflet/dist/leaflet.css';
import './styles/main.css';

// 首页与地图页静态导入、打进主包：线上曾出现懒加载 chunk 未完成导致整页空白，
// 单包加载成功即渲染，代价是首包变大（gzip 后仍可接受）。
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/map', name: 'map', component: MapView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.onError((err) => {
  const app = document.getElementById('app');
  if (app && !app.textContent?.trim()) {
    app.innerHTML = `<div style="min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#12071f;color:#f6ecff;font-family:system-ui,sans-serif;text-align:center;padding:24px">
      <div style="font-size:24px;font-weight:800">页面没加载出来</div>
      <div style="color:#cdb8e8">路由出错：${String(err).slice(0, 200)}</div>
      <button onclick="location.reload()" style="min-height:44px;padding:0 22px;border:0;border-radius:12px;background:#ff2e88;color:#fff;font-size:16px">刷新重试</button>
    </div>`;
  }
});

createApp(App).use(createPinia()).use(router).mount('#app');
