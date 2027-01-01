// 真实浏览器验收：桌面 1440 / 手机 390 / 小屏 320，截图到 verification/
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const EXE = process.env.CHROMIUM_PATH || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell`;
mkdirSync(new URL('../verification', import.meta.url), { recursive: true });
const shot = (name) => new URL(`../verification/${name}.png`, import.meta.url).pathname;
const results = [];
const check = (name, ok, extra = '') => { results.push({ name, ok, extra }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); };

const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY;
let proxy;
if (proxyUrl) { const u = new URL(proxyUrl); proxy = { server: `${u.protocol}//${u.host}`, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), bypass: '127.0.0.1,localhost' }; }

// VM 内 Chromium 直连瓦片源会被代理隧道拦截；验收时由 Node 转发真实瓦片（内容不变），
// 证明应用内底图渲染与点位对齐。线上用户浏览器直连源站，不走此转发。
const tileCache = new Map();
async function installTileProxy(page) {
  await page.route('**gta6.fbritoferreira.com/tiles/**', async (route) => {
    const url = route.request().url();
    try {
      if (!tileCache.has(url)) {
        const r = await fetch(url);
        tileCache.set(url, r.ok ? Buffer.from(await r.arrayBuffer()) : null);
      }
      const body = tileCache.get(url);
      if (body) await route.fulfill({ status: 200, contentType: 'image/webp', body });
      else await route.fulfill({ status: 404, body: '' });
    } catch { await route.abort(); }
  });
}

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'], ...(proxy ? { proxy } : {}) });

// ---------- 桌面 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  await installTileProxy(page);
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '/#/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.body.innerText.includes('11,253'), null, { timeout: 20000 }).catch(() => {});
  check('首页统计点位总数', await page.locator('body').innerText().then((t) => t.includes('11,253')));
  await page.waitForTimeout(900);
  await page.screenshot({ path: shot('home-desktop') });

  await page.getByRole('button', { name: /打开地图/ }).first().click();
  await page.waitForSelector('[data-testid="visible-count"]');
  await page.waitForFunction(() => /当前视图 [\d,]+ 点/.test(document.body.innerText) && !document.body.innerText.includes('当前视图 0 点'), null, { timeout: 20000 });
  await page.waitForTimeout(2500); // 瓦片加载
  await page.screenshot({ path: shot('map-desktop') });
  const countText = await page.locator('[data-testid="visible-count"]').innerText();
  check('地图点位渲染/聚合', /当前视图 [\d,]+ 点/.test(countText), countText);
  const presetOn = await page.locator('.preset-bar button.on').innerText().catch(() => '');
  check('默认预设只看收藏', presetOn.includes('只看收藏'), presetOn);
  const defaultCount = Number((countText.match(/当前视图 ([\d,]+) 点/) || [])[1]?.replace(/,/g, '') || 0);
  check('默认视图不是全部点位糊脸', defaultCount > 0 && defaultCount < 11253, `default=${defaultCount}`);

  // 筛选：清除全部 -> 只开火烈鸟
  await page.getByRole('button', { name: /清除/ }).first().click();
  await page.waitForTimeout(400);
  await page.locator('.cat-row', { hasText: '火烈鸟' }).first().click();
  await page.waitForTimeout(600);
  const filtered = await page.locator('[data-testid="visible-count"]').innerText();
  check('分类筛选（只看火烈鸟）', /当前视图 1\d\d 点/.test(filtered), filtered);
  await page.getByRole('button', { name: /全选/ }).first().click();
  await page.waitForTimeout(500);

  // 搜索定位 + 详情 + 标记完成
  await page.locator('[data-testid="point-search"] input').fill('罪恶丽晶');
  await page.waitForSelector('.result', { timeout: 10000 });
  await page.locator('.result').first().click();
  await page.waitForSelector('.detail h3', { timeout: 10000 });
  const detailTitle = await page.locator('.detail h3').innerText();
  check('搜索定位打开详情', detailTitle.length > 0, detailTitle);
  await page.waitForTimeout(1600);
  const detailText = await page.locator('.detail').innerText();
  check('详情中文玩法说明', detailText.includes('这是什么') && detailText.includes('到那儿干什么') && detailText.includes('要什么工具'));
  await page.waitForFunction(() => [...document.querySelectorAll('.detail .point-art img')].filter((i) => i.complete && i.naturalWidth > 0).length >= 4, null, { timeout: 20000 }).catch(() => {});
  const artImgs = await page.locator('.detail .point-art img').count();
  const artLoaded = await page.evaluate(() => [...document.querySelectorAll('.detail .point-art img')].filter((i) => i.complete && i.naturalWidth > 0).length);
  check('详情位置实景图（瓦片裁切）', artImgs >= 4 && artLoaded >= 4, `imgs=${artImgs} loaded=${artLoaded}`);
  check('详情附近未完成+下一最近', detailText.includes('附近未完成') && detailText.includes('下一最近'));
  check('英文原文默认折叠', detailText.includes('查看英文原文') && !detailText.includes('开放数据说明（英文）'));
  await page.screenshot({ path: shot('detail-desktop') });
  await page.getByRole('button', { name: /标记完成/ }).click();
  await page.waitForTimeout(400);
  check('标记完成', await page.locator('body').innerText().then((t) => t.includes('已完成')));
  const urlAfter = page.url();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.detail h3', { timeout: 20000 }).catch(() => {});
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('leonida-map-v1') || '{}').completed?.length || 0);
  check('深链刷新后详情+进度持久化', persisted >= 1 && urlAfter.includes('point='), `completed=${persisted} url=${urlAfter}`);

  // 收集清单
  await page.goBack(); await page.waitForTimeout(600);
  await page.getByRole('button', { name: /收集清单/ }).first().click();
  await page.waitForSelector('.checklist', { timeout: 10000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot('checklist-desktop') });
  check('收集清单打开', true);
  await page.mouse.click(500, 450); // 点遮罩关闭
  await page.waitForTimeout(500);

  // 自定义标点
  await page.getByRole('button', { name: /工具/ }).first().click();
  await page.getByRole('button', { name: /新增自定义标点/ }).click();
  await page.waitForTimeout(400);
  const box = await page.locator('[data-testid="leaflet-map"]').boundingBox();
  await page.mouse.click(box.x + box.width * 0.62, box.y + box.height * 0.45);
  await page.waitForSelector('.pin-form input', { timeout: 10000 });
  await page.locator('.pin-form input').first().fill('验收测试标点');
  await page.getByRole('button', { name: /保存标点/ }).click();
  await page.waitForTimeout(500);
  const pins = await page.evaluate(() => JSON.parse(localStorage.getItem('leonida-map-v1') || '{}').customPins?.length || 0);
  check('自定义标点保存', pins >= 1, `pins=${pins}`);

  // 测距
  await page.getByRole('button', { name: /工具/ }).first().click();
  await page.getByRole('button', { name: /^测距$/ }).click(); await page.waitForTimeout(700);
  await page.mouse.click(box.x + box.width * 0.45, box.y + box.height * 0.5);
  await page.mouse.click(box.x + box.width * 0.65, box.y + box.height * 0.4);
  await page.waitForTimeout(400);
  const measure = await page.locator('.mode-chip').innerText().catch(() => '');
  check('测距工具', /km/.test(measure), measure);
  await page.locator('.mode-chip button').click();

  // 导出/导入
  await page.getByRole('button', { name: /工具/ }).first().click();
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.getByRole('button', { name: /导出进度/ }).click(),
  ]);
  const dlPath = shot('export-progress').replace('.png', '.json');
  await download.saveAs(dlPath);
  const exported = readFileSync(dlPath, 'utf8');
  check('导出进度 JSON', exported.includes('completed'));
  await page.locator('.tools textarea').fill(exported);
  await page.getByRole('button', { name: /导入粘贴的进度/ }).click();
  await page.waitForTimeout(600);
  check('导入进度 JSON', await page.locator('body').innerText().then((t) => t.includes('导入成功')));

  const realErrors = errors.filter((e) => !/favicon|Failed to load resource.*404/.test(e));
  check('桌面控制台零报错（不含瓦片404）', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
  await ctx.close();
}

// ---------- 手机 390 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15' });
  const page = await ctx.newPage();
  await installTileProxy(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '/#/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.body.innerText.includes('11,253'), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: shot('home-mobile-390') });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('手机首页无横向溢出', overflow <= 1, `overflow=${overflow}`);

  await page.getByRole('button', { name: /开始收集/ }).click();
  await page.waitForSelector('.bottom-nav', { timeout: 15000 });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: shot('map-mobile-390') });
  check('手机底部导航', await page.locator('.bottom-nav button').count() === 5);

  // 筛选抽屉 + 系统返回逐层关闭
  await page.locator('.bottom-nav button', { hasText: '筛选' }).click();
  await page.waitForSelector('.filter-panel', { timeout: 10000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot('filter-mobile-390') });
  await page.goBack();
  await page.waitForTimeout(600);
  const drawerGone = await page.locator('.filter-panel').count() === 0;
  const stillMap = page.url().includes('/map');
  check('返回键关筛选抽屉不退出地图', drawerGone && stillMap, page.url());

  // 搜索 -> 详情 bottom sheet -> 返回关闭
  await page.locator('.bottom-nav button', { hasText: '搜索' }).click();
  await page.locator('.mobile-search input').fill('火烈鸟');
  await page.waitForSelector('.mobile-search .result', { timeout: 10000 });
  await page.locator('.mobile-search .result').first().click();
  await page.waitForSelector('.detail h3', { timeout: 10000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: shot('detail-mobile-390') });
  check('手机详情底部 sheet', true);
  await page.goBack();
  await page.waitForTimeout(600);
  check('返回键关详情不退出', await page.locator('.detail').count() === 0 && page.url().includes('/map'));
  check('手机无页面错误', errors.length === 0, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- 小屏 320 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await installTileProxy(page);
  await page.goto(BASE + '/#/map', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.bottom-nav', { timeout: 15000 });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: shot('map-mobile-320') });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('320px 地图无横向溢出', overflow <= 1, `overflow=${overflow}`);
  await ctx.close();
}

// ---------- 瓦片源失败降级 ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.route('**gta6.fbritoferreira.com/tiles/**', (r) => r.abort());
  await page.goto(BASE + '/#/map', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.tile-banner', { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: shot('tile-failure-mobile') });
  const banner = await page.locator('.tile-banner').innerText().catch(() => '');
  check('瓦片失败可见降级提示（非白屏）', banner.includes('底图'), banner.slice(0, 60));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n验收 ${results.length - failed.length}/${results.length} 通过`);
if (failed.length) process.exit(1);
