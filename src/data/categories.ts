// 分类体系（单一配置源）：新增分类只改这里。
// 大类对齐游民式结构：重要/差事/收藏/收藏卡/任务/活动/载具与服务/武装国度/服装/餐饮/其他。
import {
  Home, Zap, Sparkles, Car, Crosshair, Users, Landmark, HandCoins, Store, Hammer,
  FlaskConical, Vault, Radio, Bird, Package, Gift, Container, Shell, BookOpen, Paintbrush,
  Waves, BookCopy, Music, Mail, Palette, Coins, Gem, Watch, ScanEye, Layers, ListTodo,
  Flag, Target, Rocket, ArrowDownWideNarrow, Volleyball, Gamepad2, Fish, Rabbit, Anchor,
  Plane, Bike, HeartPulse, Trees, Bus, Wrench, ShoppingBag, Shirt, UtensilsCrossed,
  Building2, Shield, Hotel, MapPin, Bird as BirdIcon,
} from '@lucide/vue';
import type { Component } from 'vue';

export interface CategoryDef {
  key: string; nameZh: string; nameEn: string; group: string; color: string; icon: Component;
  /** 是否计入收集进度（商店/设施类也可标记，但默认筛选时可一键只看可收集） */
  collectible: boolean;
}

export const GROUPS = ['重要', '差事', '收藏', '收藏卡', '任务', '活动', '载具与服务', '武装国度', '服装', '餐饮', '其他'] as const;

const c = (key: string, nameZh: string, nameEn: string, group: string, color: string, icon: Component, collectible = true): CategoryDef =>
  ({ key, nameZh, nameEn, group, color, icon, collectible });

export const CATEGORIES: CategoryDef[] = [
  // 重要
  c('safehouse', '藏身处与车库', 'Safehouses & Garages', '重要', '#ffd60a', Home),
  c('event', '随机事件', 'Random Events', '重要', '#ff006e', Zap),
  c('easteregg', '彩蛋与秘密', 'Secrets & Easter Eggs', '重要', '#b5e48c', Sparkles),
  c('vehicle', '出众载具', 'Standout Vehicles', '重要', '#f72585', Car),
  c('weapon', '武器拾取', 'Weapon Pickups', '重要', '#c77dff', Crosshair),
  // 差事
  c('gang', '帮派作业点', 'Gang Operations', '差事', '#d62828', Users),
  c('bank', '银行差事', 'Banks & Vaults', '差事', '#e9c46a', Landmark),
  c('payday', '发薪日贷款店', 'Payday Loans', '差事', '#bc6c25', HandCoins),
  c('store', '可抢劫商店', 'Stores to Stick Up', '差事', '#8ecae6', Store),
  c('smash', '砸抢点', "Smash 'n' Grabs", '差事', '#f77f00', Hammer),
  c('kittylab', '喵砂实验室', 'Kitty Litter Labs', '差事', '#c86bfa', FlaskConical),
  c('safe', '保险箱', 'Safes', '差事', '#c9a227', Vault),
  c('towatm', '可拖走 ATM', 'Towable ATMs', '差事', '#2ec4b6', Radio),
  // 收藏
  c('flamingo', '火烈鸟', 'Cocaine Flamingos', '收藏', '#ff6fae', BirdIcon),
  c('package', '隐藏包裹', 'Hidden Packages', '收藏', '#ffb703', Package),
  c('loot', '黄色战利品箱', 'Yellow Loot Boxes', '收藏', '#ffe066', Gift),
  c('scoop', 'SCOOP 集装箱', 'SCOOP Containers', '收藏', '#fb8500', Container),
  c('meteorite', '陨石', 'Meteorites', '收藏', '#e0409e', Shell),
  c('magazine', '杂志书籍漫画', 'Magazines, Books & Comics', '收藏', '#c77dff', BookOpen),
  c('streetart', 'Ahol 街头艺术', 'Ahol Street Art', '收藏', '#06d6a0', Paintbrush),
  c('underwater', '水下发现', 'Underwater Discoveries', '收藏', '#2a9df4', Waves),
  c('bookswap', '图书交换', 'Book Swaps', '收藏', '#9d4edd', BookCopy),
  c('playlist', '独特歌单', 'Unique Playlists', '收藏', '#e76f51', Music),
  c('bottle', '瓶中信', 'Messages in a Bottle', '收藏', '#48cae4', Mail),
  c('mural', '1010 壁画', '1010 Murals', '收藏', '#ff5d8f', Palette),
  c('doubloon', '达布隆硬币', 'Doubloons', '收藏', '#d4a373', Coins),
  c('treasure', '宝藏', 'Treasures', '收藏', '#e0a100', Gem),
  c('watch', '奢侈手表', 'Luxury Watches', '收藏', '#e0e1dd', Watch),
  c('waink', 'WAiNK 扫描', 'WAiNK Scans', '收藏', '#7ae582', ScanEye),
  // 收藏卡
  c('card', '收藏卡', 'Collectible Cards', '收藏卡', '#ffd166', Layers),
  // 任务
  c('other', '任务与杂项', 'Missions & Misc', '任务', '#f1fa8c', ListTodo),
  c('bret', '布雷特目标板', "Bret's Target Decks", '任务', '#a3b18a', Target),
  // 活动
  c('race', '竞速赛', 'Races', '活动', '#06d6a0', Flag),
  c('range', '靶场竞技', 'Shooting Ranges', '活动', '#adb5bd', Target),
  c('drone', '无人机竞速', 'Drone Time Trials', '活动', '#90e0ef', Rocket),
  c('basejump', '定点跳伞', 'BASE Jumps & Parachuting', '活动', '#3a86ff', ArrowDownWideNarrow),
  c('hoop', '篮球框', 'Basketball Hoops', '活动', '#fb8500', Volleyball),
  c('arcade', '电子游戏与台球', 'Video Games, Pool & Mini Golf', '活动', '#b8c0ff', Gamepad2),
  c('fishing', '钓鱼点', 'Fishing Spots', '活动', '#00b4d8', Fish),
  c('hunting', '狩猎点', 'Hunting', '活动', '#6a994e', Rabbit),
  c('bridge', '桥下飞行', 'Under the Bridge', '活动', '#4361ee', Anchor),
  c('knife', '贴地飞行', 'Knife Flights', '活动', '#4895ef', Plane),
  c('stunt', '飞车特技', 'Stunt Jumps', '活动', '#ef476f', Bike),
  c('meditation', '冥想点', 'Meditation Spots', '活动', '#4cc9f0', HeartPulse),
  c('leisure', '健身高尔夫影院', 'Gym, Golf & Cinema', '活动', '#9b5de5', Trees, false),
  // 载具与服务
  c('transport', '交通站点', 'Transport', '载具与服务', '#00bbf9', Bus, false),
  c('fence', '销赃与喷漆', "Fences & Pay 'n' Spray", '载具与服务', '#9a8c98', Wrench, false),
  c('shop', '商店与服务', 'Shops & Services', '载具与服务', '#80ed99', ShoppingBag, false),
  // 武装国度
  c('gunshop', '武装国度', 'Ammu-Nation', '武装国度', '#ff5964', Crosshair, false),
  // 服装
  c('clothing', '服装拾取', 'Clothing Pickups', '服装', '#f28482', Shirt),
  c('clothesShop', '服装美容店', 'Clothing & Beauty Shops', '服装', '#ffafcc', Shirt, false),
  // 餐饮
  c('food', '餐饮夜生活', 'Food, Bars & Clubs', '餐饮', '#ff9f1c', UtensilsCrossed, false),
  // 其他
  c('building', '地标建筑', 'Buildings & Landmarks', '其他', '#ced4da', Building2, false),
  c('civic', '警局医院市政', 'Police, Hospitals & Government', '其他', '#577590', Shield, false),
  c('hotel', '酒店', 'Hotels', '其他', '#ffd6a5', Hotel, false),
  c('nature', '自然景点', 'Nature', '其他', '#95d5b2', Trees, false),
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((x) => [x.key, x]));
export const FALLBACK_CATEGORY: CategoryDef = c('unknown', '其他点位', 'Other', '其他', '#ffffff', MapPin);

export const REGIONS: Record<string, { nameZh: string; nameEn: string; center: [number, number]; zoom: number; desc: string }> = {
  vice: { nameZh: '罪恶城', nameEn: 'Vice City', center: [500, 470], zoom: 3, desc: '霓虹、海滩与不夜城' },
  keys: { nameZh: '列奥尼达群岛', nameEn: 'Leonida Keys', center: [470, 640], zoom: 3, desc: '跨海大桥与礁岛小镇' },
  grassrivers: { nameZh: '草河湿地', nameEn: 'Grassrivers', center: [380, 420], zoom: 3, desc: '沼泽、鳄鱼与秘密' },
  gellhorn: { nameZh: '格尔霍恩港', nameEn: 'Port Gellhorn', center: [300, 430], zoom: 3, desc: '港口、工业与旧梦' },
  ambrosia: { nameZh: '安布罗西亚', nameEn: 'Ambrosia', center: [430, 330], zoom: 3, desc: '内陆小城与帮派地盘' },
  kalaga: { nameZh: '卡拉加山', nameEn: 'Mount Kalaga', center: [330, 280], zoom: 3, desc: '国家公园与山地' },
};
