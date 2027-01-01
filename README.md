# 列奥尼达全收集互动地图 · Leonida Atlas

非官方粉丝项目：GTA VI 列奥尼达州全收集互动地图，**无需登录**，收集进度只存在浏览器本地。
与 Rockstar Games、Take-Two Interactive、游民星空无关；Grand Theft Auto、GTA VI、Vice City、Leonida 为其各自所有者的商标。
视觉为同风格原创实现（Vice City 霓虹落日粉/橙/青、自绘棕榈剪影与镀铬字效），不含官方图、Logo 或游民星空的底图/点位/攻略内容；详情页提供「去游民星空看图文攻略」外链作为补充。

## 功能

- **首页**：霓虹落日 Hero（视差/渐入/跑马灯，尊重 `prefers-reduced-motion`）、实时统计、按大类探索、六大区域入口、继续收集推荐
- **地图**：Leaflet 拖动/滚轮/双指缩放、+/- 与回全图、昼夜/高对比底图、11,000+ 点位聚合分级渲染（Canvas + 视口过滤）、显示名称开关
- **筛选**：11 个大类（重要/差事/收藏/收藏卡/任务/活动/载具与服务/武装国度/服装/餐饮/其他）56 个分类，分组折叠、每类计数与完成数、单类/整组开关、全选/清除、只看可收集、全部/未完成/已完成、清除完成状态（二次确认）
- **搜索**：中英文名/区域/分类，防抖、键盘上下选择、回车定位
- **详情**：中文名/英文名/分类/区域/说明/坐标、标记完成、收藏、复制分享链接、附近未完成一键跳转
- **收集清单**：按大类/分类的完成进度、只看未完成、点位列表跳转
- **工具**：自定义标点（地图点选、本地保存、可删）、多点测距（含超跑/直升机耗时估算）、收藏列表、进度 JSON 导入/导出
- **深链**：`#/map?point=<id>` 打开即定位；`?group=<大类>`、`?region=<区域>`、`?panel=checklist`
- **移动端**：底部导航、筛选抽屉、详情底部 sheet、触控 ≥44px、搜索框 16px 防 iOS 缩放、安全区适配、系统返回键逐层关闭覆盖层
- **降级**：底图瓦片失败自动切换昼夜源并显示可见提示，点位功能不受影响；数据加载骨架与失败重试

## 数据（开放授权，合并去重）

`npm run sync-data` 合并三份开放数据集生成 `public/data/points.json`（当前 **11,253 点 / 56 分类**）：

| 来源 | 内容 | 许可证 |
|---|---|---|
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) locations + places | 收集品/活动/差事/商店等点位、英文说明、昼夜底图瓦片（远程加载） | CC BY 4.0 |
| [gtadb.org](https://map.gtadb.org) 经 [NoManPlay/gta6-map](https://github.com/NoManPlay/gta6-map) 的 landmarks-cn | 中文地标名、区域中文名 | CC BY 4.0 |

合并规则：坐标统一到 1024 单位系（gtadb 的 gx/gy 按 `x=(gx+16384)/32, y=(16384-gy)/32` 换算）；补充数据集与主集同名且距离 <1.6 单位去重并补中文名/区域；未命名建筑不纳入（避免灌水）；商店按子类型拆到武装国度/服装/载具与服务大类。每个点位带 `s` 来源字段。`npm run validate-data` 校验总数勾稽、分类合法、坐标范围、重复 id。
署名要求见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)，页面底图角标保留 CC BY 署名。

说明文字为开放数据的英文说明；v2 起详情默认全中文：中文标题（无中文名时「分类 · 区域 · 第 N 个」）、
每类中文玩法说明（这是什么/到那儿干什么/要什么工具）、英文说明经本地词典/模板翻译
（8,372 条带说明点位中 98.9% 译出中文、31.4% 无残留英文词，专有名词除外），英文原文折叠在详情里。
不含游民星空的中文攻略。

## v2 更新（2027-01-01）

- **全中文**：标题/搜索/筛选/清单/按钮全中文，英文原名降为副标题；防剧透开关可隐藏说明与原名
- **有图片**：详情顶部「位置实景图」用 CC BY 底图瓦片按坐标裁切放大（带定位针、昼夜跟随、失败降级占位）；
  首页大类卡片原创霓虹 SVG 场景图、区域卡片瓦片实景图
- **好用**：默认只看收藏（收藏+收藏卡 3,745 点，不再一万个点糊脸），预设条一键切换全部/只看收藏/只看未完成；
  标记带类别字形（鸟/卡/包…）；双击/长按分类只看该类；详情「下一最近」+附近未完成列表；
  路线串联（加入路线按顺序刷）、私人备忘；清单可按区域分组；数据加载显示进度百分比

## 技术栈与结构

Vue 3 + Vite + TypeScript + Pinia + Vue Router（hash history）+ Naive UI + Leaflet + motion-v + Lucide 图标。

```
app/index.html        入口
src/views/            HomeView（首页）/ MapView（地图）
src/components/       FilterPanel / SearchBox / DetailPanel / ChecklistPanel / PointArt（瓦片位置图）/ GroupArt（大类场景图）
src/stores/           data（点位加载与搜索）/ progress（本地持久化，带版本号）
src/data/             categories.ts 分类配置源、zh.ts 中文层（玩法说明/对照表/翻译词典）、types.ts
src/styles/main.css   霓虹主题与 Leaflet 覆盖样式
scripts/              sync-data（数据合并）/ validate-data（校验）/ sync-dist（产物同步到仓库根）
tests/                data.test.mjs 数据断言、verify.mjs 真实浏览器验收（桌面/390/320/瓦片失败）
public/data/          points.json（构建时复制到根目录 data/）
index.html + assets/ + data/   构建产物，GitHub Pages 从仓库根直接服务
```

## 开发与部署

```bash
npm install
npm run sync-data      # 可选：重新合并开放数据
npm run dev            # 本地开发
npm run build          # 类型检查 + 构建 + 同步产物到仓库根
npm test               # 数据断言 + 校验
```

部署（GitHub Pages）：把本仓库推到 GitHub 后，Settings → Pages → Build and deployment → Source 选 **Deploy from a branch**，Branch 选 `main` / `/ (root)`，保存即可。产物使用相对路径（base `./`）+ hash 路由，适配 `https://<用户>.github.io/gta6-map/` 子路径，无需改配置。底图瓦片远程加载自 Open GTA 6 Map（CC BY 4.0，CORS `*`），仓库内无二进制文件。

## 已知限制

- 点位说明为英文开放数据说明，中文名覆盖以地标/区域为主，通用收集品以分类中文名呈现
- 载具按「出众载具」点位收录，未做按型号筛选；动物以狩猎/钓鱼点位收录，未做按物种筛选
- 无账号体系：进度只存本地，换设备靠导出/导入 JSON；无评论/评分/路书/PSN 奖杯同步
- 底图依赖源站可用性，失败时自动切换昼夜源并提示，点位功能保持可用
