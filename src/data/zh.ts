// 中文层：分类玩法说明、子类型/区域对照、点位中文标题、英文说明词典化翻译。
// 说明原文来自开放数据（CC BY 4.0）；这里只做本地词典/模板翻译，译不出的部分在详情里折叠展示原文。
import { CATEGORY_MAP, FALLBACK_CATEGORY } from './categories';
import type { MapPoint } from './types';

export interface CategoryGuide { what: string; how: string; need: string }

/** 每类中文玩法说明：这是什么 / 到那儿干什么 / 要什么工具或条件 */
export const CATEGORY_GUIDE: Record<string, CategoryGuide> = {
  safehouse: { what: '可以买下或解锁的藏身处与车库，是存车、换装、休息的据点。', how: '到门口看价格或解锁条件，买下后能在地图上快速识别，车停进车库才算存好。', need: '需要现金；部分要先推进主线章节解锁。' },
  event: { what: '路上随机刷新的小事件：抢劫、求助、飙车、动物袭击等，错过可能换个时间再刷。', how: '靠近后看小地图提示，按事件要求帮忙、追赶或制服，完成后给钱或好感类奖励。', need: '建议随身带武器和一辆车；有些事件只在白天或夜里出现。' },
  easteregg: { what: '开发者藏的彩蛋与秘密地点，多半是看个乐子、拍照打卡。', how: '到点位附近仔细看周围环境，有些要等特定时间或站到特定角度才触发。', need: '一般不需要工具；个别需要潜水装备或飞行载具到达。' },
  vehicle: { what: '固定刷新的稀有/改装载具，停在指定位置等你开走。', how: '到点位找到车直接开走，想长期保留就开回自家车库或去喷漆店登记。', need: '部分车有追踪器，要先去销赃/喷漆店处理；个别在锁着的院子里。' },
  weapon: { what: '地上能直接捡的武器或独特武器，捡了就进武器轮。', how: '走到武器旁按拾取键；独特武器通常带特殊涂装，只刷一次。', need: '不需要工具；有些在屋顶/水下，要爬梯或潜水。' },
  gang: { what: '帮派的地盘作业点，打下来能削弱帮派、拿钱拿货。', how: '先侦查人数和掩体，逐个清掉守卫，再搜刮现场的现金与货物。', need: '建议带步枪、防弹衣和回血食物；夜里突袭更容易。' },
  bank: { what: '可以抢的银行：柜台抢劫快进快出，金库抢劫钱多但更危险。', how: '先看详情里的安保等级和预估收益，戴面具进门控制人质，拿钱后立刻规划逃跑路线。', need: '需要染料包干扰器等装备（推进剧情解锁）；准备好逃逸车辆。' },
  payday: { what: '发薪日贷款店，柜台有标记钞票的小型抢劫点。', how: '进店掏枪控制店员，拿走柜台和保险箱的钱，速战速决。', need: '需要染料包干扰器处理标记钞票；收益看详情里的预估金额。' },
  store: { what: '能持枪抢劫的商店（便利店、酒铺、典当行等）。', how: '进店瞄准店员拿钱，有些店后间还有保险箱；安保高的店会反抗或报警。', need: '一把枪即可；先看详情的安保等级和预估收益再决定。' },
  smash: { what: '砸抢点：橱窗或柜台里摆着值钱货，砸开就跑。', how: '用枪托或武器砸碎玻璃，抓起货物上车走人，停留越久警星越高。', need: '建议提前把车停在门口朝外；不需要特殊工具。' },
  kittylab: { what: '喵砂（毒品）实验室，帮派的制毒窝点。', how: '清掉守卫后搜刮现金和货物，有些实验室能接管或摧毁。', need: '建议带步枪和防弹衣；注意室内近距离交火。' },
  safe: { what: '藏在建筑里的保险箱，里面是现金，有时还有收藏卡。', how: '先看详情：写「无需密码」直接开；写需要密码的，密码就在附近的纸条、电脑或人身上找。', need: '需要密码的先在同栋楼里找线索；两个保险箱的点位要分房间/楼层找。' },
  towatm: { what: '能用拖车整台拖走的 ATM 机，拖到指定地点拆开拿钱。', how: '开拖车到 ATM 后面挂钩，拖着走时速度别太快，避开警察。', need: '需要拖车（详情或附近常有）；拖行时容易被通缉。' },
  flamingo: { what: '藏在各处的粉色火烈鸟雕像，经典收集品，集齐有奖励。', how: '到点位附近找粉色火烈鸟，靠近拾取或破坏即可计数；很多在屋顶、泳池边、院子里。', need: '不需要工具；高处的可爬梯、跳伞或开直升机接近。' },
  package: { what: '隐藏包裹，老 GTA 的经典收集，集齐解锁武器/载具奖励。', how: '包裹常藏在建筑背面、水下、屋顶角落，听到/看到发光就靠近拾取。', need: '水下的需要潜水装备；高处的需要飞行载具或跳伞。' },
  loot: { what: '黄色战利品箱，开箱随机给现金、珠宝，有时有收藏卡。', how: '走到箱子旁打开即可；详情写了位置（屋顶/电话亭等），照着找。', need: '不需要工具；开箱动作有几秒，注意周围敌人。' },
  scoop: { what: 'SCOOP 集装箱/木箱，里面是随机货物：现金、珠宝、收藏卡。', how: '铁皮集装箱要用切割工具切开；木箱直接砸开或开枪打碎。', need: '铁皮箱需要切割工具（Cut-Off Tool）；木箱不需要。' },
  meteorite: { what: '散落在野外和水底的陨石碎片，收集后可卖给典当行。', how: '陆地上的在地面发光很好找；水下的按详情写的深度潜下去捡。', need: '水下碎片需要潜水装备；深水区注意氧气。' },
  magazine: { what: '杂志、书籍和漫画收集品，有些能解锁发型/纹身等外观。', how: '在桌子、货架、床头等位置拾取，集齐一套有额外奖励。', need: '不需要工具；多在室内，注意别漏看桌面。' },
  streetart: { what: 'Ahol 风格的街头涂鸦墙，拍照打卡类收集。', how: '找到墙面涂鸦，靠近互动或拍照即可计数。', need: '不需要工具；多在小巷和建筑侧墙。' },
  underwater: { what: '水下发现：沉船、宝藏、水下彩蛋等。', how: '潜到点位深度仔细看，沉船残骸里常有宝藏和收集品。', need: '需要潜水装备；深处注意氧气和鲨鱼。' },
  bookswap: { what: '街头图书交换箱，放一本拿一本的小收集。', how: '打开交换箱互动即可，顺手看看有没有新书。', need: '不需要工具。' },
  playlist: { what: '独特歌单收集，解锁车载电台里的隐藏歌单。', how: '在点位拾取歌单物品（常是唱片/磁带类道具）。', need: '不需要工具。' },
  bottle: { what: '瓶中信，海边或水边的漂流瓶，里面有藏宝线索。', how: '捡起瓶子读信，按线索去找对应的宝藏。', need: '不需要工具；多在海滩和码头边。' },
  mural: { what: '1010 大型壁画，整面墙的涂鸦艺术。', how: '到墙前欣赏/拍照互动即可计数，站远一点看全貌。', need: '不需要工具。' },
  doubloon: { what: '金色达布隆硬币，藏在水边和遗迹里的贵重收集品。', how: '硬币会发光，靠近拾取；卖给典当行很值钱。', need: '水边的可能要潜水；不需要其他工具。' },
  treasure: { what: '埋藏的宝藏，多半要用金属探测器挖出来。', how: '到点位附近开金属探测器，信号最强处挖掘。', need: '需要金属探测器；沉船宝藏还要潜水装备。' },
  watch: { what: '奢侈手表，值钱的收藏品，可卖给典当行。', how: '在展示柜、桌面、保险箱附近拾取。', need: '不需要工具；有些在锁着的店里。' },
  waink: { what: 'WAiNK 应用扫描点：地标、雕塑和猎奇物件，扫了涨图鉴。', how: '打开手机 WAiNK 应用，对准目标扫描即可。', need: '需要先解锁 WAiNK 应用；站在能看清目标的位置扫。' },
  card: { what: '收藏卡，成套收集，集齐一套有奖励；卡面多为球队/角色。', how: '卡片很小，常在桌上、货架、箱子里；详情写了所属套装，照位置找。', need: '不需要工具；开战利品箱和保险箱也有概率出卡。' },
  other: { what: '任务与杂项点位：支线任务、特殊互动和剧情相关地点。', how: '到点位看互动提示，有些要特定章节或时间才触发。', need: '视任务而定；没触发就先推进主线再回来。' },
  bret: { what: '布雷特目标板：他发来的目标清单，按图索骥找目标。', how: '地图上的圈是大致范围，布雷特发来牌组后会在地图上标出确切搜索区。', need: '需要先接到布雷特的牌组任务。' },
  race: { what: '竞速赛起点，街头赛、越野赛、船赛等。', how: '到起点报名参赛，赢了给钱和解锁更难的赛事。', need: '准备一辆调校好的车；部分赛事只在夜里开。' },
  range: { what: '靶场竞技，打靶挑战练枪法。', how: '进靶场选挑战模式，按规则打中目标计分。', need: '需要自带或租用武器；完成挑战解锁折扣。' },
  drone: { what: '无人机竞速计时赛，操控无人机穿环。', how: '在起点启动挑战，操控无人机依次穿过光环，越快奖励越高。', need: '需要解锁无人机；先熟悉操控再冲成绩。' },
  basejump: { what: '定点跳伞点，从高处跳下开伞滑翔到落点。', how: '爬到点位高处起跳，控制降落伞落进目标圈。', need: '需要降落伞；先确认落点再跳。' },
  hoop: { what: '篮球框，可以投篮小游戏的篮筐。', how: '站到篮筐前互动投篮，连进有奖励。', need: '不需要工具。' },
  arcade: { what: '电子游戏、台球、迷你高尔夫等娱乐小游戏点。', how: '到机器/球桌前互动开玩，赢了有小额奖励。', need: '带点零钱即可。' },
  fishing: { what: '钓鱼点，能钓到不同鱼种卖钱或完成图鉴。', how: '在水边抛竿等咬钩，不同水域和时段鱼种不同。', need: '需要鱼竿和鱼饵（渔具店买）。' },
  hunting: { what: '狩猎点：野生动物出没地，猎取皮毛和肉卖钱。', how: '潜行接近动物，一击致命的皮毛品质最好；详情有动物种类。', need: '建议带步枪/弓；注意保护动物猎杀的通缉风险。' },
  bridge: { what: '桥下飞行挑战：开飞机从桥洞下穿过去。', how: '驾驶飞机低空对准桥洞直线穿过，算完成一处。', need: '需要飞机；速度放慢、提前对准。' },
  knife: { what: '贴地飞行挑战：贴着地面/建筑侧飞穿过指定区域。', how: '开飞机侧身（刀锋姿态）贴地飞过标记点。', need: '需要飞机和熟练的低空操控。' },
  stunt: { what: '飞车特技跳跃点：高速冲上跳台飞跃一段距离。', how: '开车/骑摩托全速冲向跳台，空中稳住车身，干净落地算成功。', need: '需要速度够快的载具；详情有时写了挑战要求（如前空翻）。' },
  meditation: { what: '冥想点，杰森和露西娅各冥想一次解锁奖励。', how: '到点位坐下冥想，两个主角各来一次。', need: '不需要工具；风景好的地方顺手拍照。' },
  leisure: { what: '健身房、高尔夫、影院等休闲设施。', how: '进店互动：健身涨属性、高尔夫小游戏、看电影消磨时间。', need: '带点现金付费即可。' },
  transport: { what: '交通站点：公交站、电动车充电桩、直升机坪、码头等。', how: '公交站可等车/快速移动，充电桩给电动车充电，停机坪停直升机。', need: '不需要工具；看详情写的具体类型。' },
  fence: { what: '销赃与喷漆店：卖赃物、改车漆、去掉车辆追踪器。', how: '把偷来的车开进去喷漆登记，或把收集品卖掉换钱。', need: '带现金付改装费；有追踪器的车先来这里处理。' },
  shop: { what: '商店与服务：便利店、加油站、电子产品店、典当行等。', how: '进店买补给/服务；典当行收收藏卡、硬币、陨石等收集品。', need: '带现金；部分商店也能抢（见可抢劫商店）。' },
  gunshop: { what: '武装国度枪店，买枪、配件、弹药和装备。', how: '进店看库存等级，标准库存最常见，高级库存有好枪。', need: '带足现金；推进章节解锁更多库存。' },
  clothing: { what: '地上/店里能直接拿的服装单品，拿了进衣柜。', how: '走到衣服旁拾取，套装集齐有额外效果，看详情的套装名。', need: '不需要工具。' },
  clothesShop: { what: '服装与美容店：买衣服、理发、纹身。', how: '进店试穿购买，风格看详情（休闲/运动/正装/纪念品等）。', need: '带现金；不同店风格不同。' },
  food: { what: '餐饮与夜生活：餐厅、酒吧、夜店、街头小吃。', how: '吃东西回血补状态，酒吧夜店有小游戏和随机事件。', need: '带点现金；喝多了走路会晃。' },
  building: { what: '地标建筑，城市里有名有姓的大楼和场所。', how: '路过打卡认路用，有些建筑可进入探索。', need: '不需要工具。' },
  civic: { what: '警局、医院、市政等公共机构。', how: '医院治伤、警局周边注意通缉；认路地标。', need: '有通缉时别靠近警局。' },
  hotel: { what: '酒店和汽车旅馆，可休息存档的落脚点。', how: '进店开房休息，恢复状态并推进时间。', need: '带现金付房费。' },
  nature: { what: '自然景点：海滩、沼泽、山地、泉眼等风光地。', how: '观光拍照，附近常藏收集品和野生动物。', need: '野外注意鳄鱼和蛇。' },
};

/** 标记上的单字图标（原创字形标记，一眼分清类别） */
export const KIND_GLYPH: Record<string, string> = {
  safehouse: '家', event: '事', easteregg: '蛋', vehicle: '车', weapon: '枪', gang: '帮', bank: '银',
  payday: '贷', store: '抢', smash: '砸', kittylab: '毒', safe: '箱', towatm: '拖', flamingo: '鸟',
  package: '包', loot: '黄', scoop: '柜', meteorite: '陨', magazine: '书', streetart: '涂', underwater: '潜',
  bookswap: '换', playlist: '歌', bottle: '信', mural: '画', doubloon: '币', treasure: '宝', watch: '表',
  waink: '扫', card: '卡', other: '任', bret: '靶', race: '赛', range: '靶', drone: '机', basejump: '伞',
  hoop: '篮', arcade: '游', fishing: '鱼', hunting: '猎', bridge: '桥', knife: '飞', stunt: '跳',
  meditation: '冥', leisure: '乐', transport: '站', fence: '赃', shop: '店', gunshop: '武', clothing: '衣',
  clothesShop: '装', food: '食', building: '楼', civic: '政', hotel: '店', nature: '景',
};

export const SUBTYPE_ZH: Record<string, string> = {
  '1010 mural': '1010 壁画', ATM: 'ATM 机', 'Ahol Street Art': 'Ahol 街头艺术', Airport: '机场',
  'Americas Next Top Hooker card': '收藏卡·美国超模', 'Ammu-Nation': '武装国度', 'Animal Spawn': '动物刷新点',
  Arcade: '街机厅', 'Armor Spawn': '防弹衣刷新点', 'BASE jump': '定点跳伞', 'Backyard Wrestling card': '收藏卡·后院摔角',
  Bank: '银行', Bar: '酒吧', 'Basketball hoop': '篮球框', 'Book swap': '图书交换', 'Bus stop': '公交站',
  'Cafe Takeout': '咖啡外带', 'Café and takeout': '咖啡与外带', 'Car Dealership': '汽车经销商', 'Car Meet': '车友聚会',
  'Car wash': '洗车店', Cinema: '影院', 'City / Town': '城市/小镇', 'Clothes shop': '服装店',
  'Clothing Pickups': '服装拾取', 'Clothing Souvenir': '纪念品服装', 'Clothing Sportswear': '运动服装',
  'Cocaine Flamingo': '火烈鸟', 'Collectible card': '收藏卡', Comics: '漫画', 'Convenience store': '便利店',
  'Delights card': '收藏卡·Delights', Doubloon: '达布隆硬币', 'Drone race': '无人机竞速', 'EV charger': '电动车充电桩',
  'Easter Egg': '彩蛋', 'Ed Comics card': '收藏卡·Ed 漫画', Electronics: '电子产品店', Fence: '销赃点',
  Ferry: '渡轮码头', 'Fire station': '消防站', 'Fishing spot': '钓鱼点', 'Food and drink': '餐饮',
  'Gang operation': '帮派作业', Garage: '车库', 'Gas station': '加油站', Golf: '高尔夫', Gym: '健身房',
  'Hair salon': '理发店', Helipad: '直升机坪', 'Hidden package': '隐藏包裹', Hospital: '医院', Hunting: '狩猎',
  'Jack Of Hearts card': '收藏卡·红心杰克', "Jason's Magazine Style": '杰森杂志风', 'Kitty Litter Lab': '喵砂实验室',
  'Knife flight': '贴地飞行', Landmark: '地标', 'Legends Of Ratface card': '收藏卡·鼠脸传说',
  'Liberty City Penetrators card': '收藏卡·自由城队', 'Liberty City Swingers card': '收藏卡·自由城挥棒队',
  'Liberty City Wrath card': '收藏卡·自由城之怒', 'Liquor store': '酒铺', 'Los Santos Corkers card': '收藏卡·洛圣都队',
  'Los Santos Panic card': '收藏卡·洛圣都恐慌队', 'Los Santos Pounders card': '收藏卡·洛圣都重锤队',
  "Lucia's Magazine Style": '露西娅杂志风', 'Luxury Watch': '奢侈手表', Magazine: '杂志', 'Magazine Tattoo': '杂志纹身',
  Marina: '游艇码头', 'Meditation spot': '冥想点', 'Message in a bottle': '瓶中信', Meteorite: '陨石',
  'Mini golf': '迷你高尔夫', 'Mod shop': '改装店', Nightclub: '夜店', 'Nine1nine card': '收藏卡·Nine1nine',
  Parachuting: '跳伞', 'Parking Garage': '停车楼', "Pay 'n' Spray": '喷漆店', 'Payday loan': '发薪日贷款',
  'Phone Store': '手机店', 'Police station': '警察局', Pool: '台球', Race: '竞速赛', 'Random event': '随机事件',
  'Right Wing card': '收藏卡·右翼', Safe: '保险箱', Safehouse: '藏身处', 'Scoop Container': 'SCOOP 集装箱',
  Shipwreck: '沉船', 'Shoe shop': '鞋店', 'Shooting range': '靶场', 'Side Mission': '支线任务',
  "Smash 'n' Grab": '砸抢', 'Standout vehicle': '出众载具', Station: '车站', 'Street food': '街头小吃',
  'Stunt jump': '飞车特技', 'Target deck': '目标牌组', 'Tattoo parlour': '纹身店', 'Towable ATM': '可拖走 ATM',
  Treasure: '宝藏', 'Under the bridge': '桥下飞行', 'Underwater discovery': '水下发现', 'Unique Weapon': '独特武器',
  'Unique playlist': '独特歌单', 'Vehicle rental': '租车点', 'Vehicle request': '车辆订购', 'Vehicle spawn': '载具刷新点',
  'Vice City Club De Futbol card': '收藏卡·罪恶城足球俱乐部', 'Vice City Flamingos card': '收藏卡·罪恶城火烈鸟队',
  'Vice City Manatees card': '收藏卡·罪恶城海牛队', 'Vice City Narcos card': '收藏卡·罪恶城毒枭队',
  'Vice City Portal': '罪恶城传送门', 'WAiNK curiosity': 'WAiNK 猎奇扫描', 'WAiNK landmark': 'WAiNK 地标扫描',
  'WAiNK sculpture': 'WAiNK 雕塑扫描', 'Waink Noflusher': 'WAiNK 扫描', 'Weapon pickup': '武器拾取',
  'Wyman Car': '怀曼的车', 'Yellow Loot Box': '黄色战利品箱', airport: '机场', building: '建筑', civic: '市政设施',
  enterable: '可进入建筑', event: '事件', fence: '销赃点', food: '餐饮', gun: '枪店', hair: '理发店',
  hotel: '酒店', landmark: '地标', leisure: '休闲设施', nature: '自然景点', police: '警察局',
  safehouse: '藏身处', shop: '商店', sport: '运动设施', transport: '交通站点',
};

export const AREA_ZH: Record<string, string> = {
  'Vice City': '罪恶城', 'Vice Beach': '罪恶海滩', 'Mariana County': '马里亚纳郡', 'Lummox County': '拉莫克斯郡',
  'Port Gellhorn': '盖尔霍恩港', 'Key Lento': '伦托岛', 'Kelly County': '凯利郡', Ambrosia: '安布罗西亚',
  Capri: '卡普里', 'Leonard County': '伦纳德郡', Hamlet: '哈姆雷特', 'Watson Bay': '沃森湾',
  'Waning Sands': '残沙镇', 'Gellhorn International Raceway': '盖尔霍恩国际赛道', Millport: '米尔波特',
  Belville: '贝尔维尔', Leonida: '列奥尼达', 'Rialto Islands': '里亚托群岛', 'Emerald Springs': '翡翠泉',
  'Vice City International Airport': '罪恶城国际机场', 'Gloriana Key': '格洛丽亚娜岛', 'Catalan Key': '加泰罗尼亚岛',
  'Ocean Beach': '海洋海滩', 'Port Vice City': '罪恶城港', Unknown: '未知区域', 'Catalan Bay': '加泰罗尼亚湾',
  Southwind: '南风镇', 'Peregrine Bay': '游隼湾', 'Vice-Dale County': '罪恶戴尔郡', 'Dalton Island': '道尔顿岛',
  Grayson: '格雷森', 'Downtown': '市中心', 'Starfish Island': '海星岛', Bluegrass: '蓝草镇', Crosstown: '穿城区',
  Rockridge: '岩岭区', 'Goose Key': '鹅岛', Southside: '南区', 'Stockyard': '牲畜场区', Tequesta: '特奎斯塔',
  'Vice Decor District': '罪恶装饰区', 'Decor District': '装饰区', 'Washington Beach': '华盛顿海滩',
  'Little Cuba': '小古巴区', 'Buck Creek': '巴克溪', 'Peacock Bay': '孔雀湾', 'Bayside': '海湾区',
  Shoreline: '海岸区', 'La Perle': '拉佩尔', Balsero: '巴尔塞罗', 'Frampton Islands': '弗兰普顿群岛',
  'Maroon Key': '栗色岛', 'Peach Palm Dr': '桃棕大道', 'Wild Hog Airfield': '野猪机场', 'One Eyed Willie': '独眼威利湾',
  'Mount Kalaga National Park': '卡拉加山国家公园', Sundown: '日落镇', 'Abismo Key': '深渊岛', Moreau: '莫罗镇',
  Grassrivers: '草河湿地', Belpoint: '贝尔角', Buckskin: '巴克斯金', Salton: '索尔顿', 'Prison': '监狱',
  'Allied Crystal': '联合水晶厂', 'Starlet Motel': '星光汽车旅馆', Redhill: '红山', 'Bobcat Key': '山猫岛',
  Yorktown: '约克镇', 'Draper Island': '德雷珀岛', 'Leaf Links': '叶链高尔夫', 'Ferry Island': '渡轮岛',
  'Tequesta Retreat': '特奎斯塔度假区', 'Historic Route 628': '628 号历史公路', 'Route 1': '1 号公路',
  'Route 61': '61 号公路', 'Route 32': '32 号公路',
};

const STREET_SUFFIX: [RegExp, string][] = [
  [/\bAve\b/g, '大道'], [/\bBlvd\b/g, '大道'], [/\bSt\b/g, '街'], [/\bDr\b/g, '路'], [/\bCir\b/g, '环路'],
  [/\bCswy\b/g, '堤道'], [/\bHwy\b/g, '公路'], [/\bRd\b/g, '路'], [/\bSW\b/g, '西南'], [/\bNW\b/g, '西北'],
  [/\bNE\b/g, '东北'], [/\bSE\b/g, '东南'],
];

export function areaZh(p: Pick<MapPoint, 'a' | 'az'>): string {
  if (p.az) return p.az;
  if (!p.a) return '';
  return p.a.split(',').map((part) => {
    const t = part.trim();
    if (AREA_ZH[t]) return AREA_ZH[t];
    let s = t;
    for (const [re, zh] of STREET_SUFFIX) s = s.replace(re, zh);
    return s;
  }).join(' · ');
}

export function subtypeZh(p: Pick<MapPoint, 't'>): string {
  return (p.t && SUBTYPE_ZH[p.t]) || '';
}

/** 中文标题：有中文名用中文名；否则「分类 · 区域 · 第N个」，英文原名作副标题 */
export function titleZh(p: MapPoint, seq?: number): string {
  if (p.z) return p.z;
  const cat = CATEGORY_MAP.get(p.k) || FALLBACK_CATEGORY;
  const area = areaZh(p);
  const base = subtypeZh(p) && subtypeZh(p) !== cat.nameZh ? `${cat.nameZh}（${subtypeZh(p)}）` : cat.nameZh;
  return [base, area, seq ? `第 ${seq} 个` : ''].filter(Boolean).join(' · ');
}

// ---------------- 英文说明词典化翻译 ----------------

const FIELDS: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/Security:\s*Low/g, '安保等级：低'],
  [/Security:\s*Medium/g, '安保等级：中'],
  [/Security:\s*High/g, '安保等级：高'],
  [/Take value:\s*(\$[\d,]+(?:\s*-\s*\$[\d,]+)?)/g, (m) => `预估收益：${m[1].replace(/\s*-\s*/, '～')}`],
  [/Robbery:\s*Teller/g, '抢劫方式：柜台'],
  [/Robbery:\s*Vault/g, '抢劫方式：金库'],
  [/Inventory:\s*Standard/g, '库存等级：标准'],
  [/Inventory:\s*([A-Za-z ]+)/g, (m) => `库存等级：${m[1].trim()}`],
  [/Parking spots:\s*(\d+)/g, (m) => `停车位：${m[1]} 个`],
  [/Unlocked:\s*Chapter\s*(\d+)(?:\s*\(([^)]+)\))?/g, (m) => `解锁条件：第 ${m[1]} 章${m[2] ? `（${m[2]}）` : ''}`],
  [/Real-life counterpart:\s*\?/g, '现实原型：未知'],
  [/Real-life counterpart:/g, '现实原型：'],
  [/Style:\s*Casual/g, '风格：休闲'],
  [/Style:\s*Sportswear/g, '风格：运动'],
  [/Style:\s*Formal/g, '风格：正装'],
  [/Style:\s*Souvenir/g, '风格：纪念品'],
  [/Style:\s*Unisex/g, '风格：中性'],
  [/Style:\s*Beauty Salon/g, '风格：美容沙龙'],
  [/Set:\s*/g, '套装：'],
  [/Gang:\s*Independent/g, '帮派：独立势力'],
  [/Challenge:\s*/g, '挑战要求：'],
];

const SENTENCES: Record<string, string> = {
  'No code needed.': '无需密码，直接打开。',
  'Open it with the Cut-Off Tool.': '用切割工具切开。',
  'Random contents (a card, cash, jewelry...).': '内容随机（收藏卡、现金、珠宝等）。',
  'Random contents.': '内容随机。',
  'Contents are random.': '内容随机。',
  'On the roof.': '在屋顶上。',
  'On the rooftop.': '在屋顶上。',
  'On the roof of the building.': '在建筑屋顶上。',
  'Stunt jump on the roof.': '特技跳台在屋顶上。',
  'In the garage.': '在车库里。',
  'Inside the garage.': '在车库里面。',
  'Inside the building.': '在建筑里面。',
  'On the dock.': '在码头上。',
  'At the top of the tower.': '在塔顶。',
  'On top of the tower.': '在塔顶。',
  'Under the bridge.': '在桥下。',
  'On the table.': '在桌子上。',
  'Behind the house.': '在房子后面。',
  'In front of the house.': '在房子前面。',
  'On the boat.': '在船上。',
  'In the parking lot.': '在停车场里。',
  'Parked here.': '车就停在这里。',
  'Can contain cash.': '里面可能有现金。',
  'Contains cash.': '里面有现金。',
  'Can contain a collectible card.': '里面可能有收藏卡。',
  'Can contain a card.': '里面可能有收藏卡。',
  'A card can be inside.': '里面可能有收藏卡。',
  'Can contain a wallet.': '里面可能有钱包。',
  'Two safes here, in different rooms or on different floors.': '这里有两个保险箱，在不同房间或不同楼层。',
  'The other needs no code.': '另一个无需密码。',
  'It needs a code that is set in the game: look for it nearby, on a note, a computer or a person.':
    '需要密码：密码是游戏里设定好的，在附近的纸条、电脑或人身上找。',
  'One needs a code that is set in the game: look for it nearby, on a note, a computer or a person.':
    '其中一个需要密码：密码在附近的纸条、电脑或人身上找。',
  'A wooden SCOOP crate: break it open, no Cut-Off Tool needed.': '木制 SCOOP 箱：直接砸开，不需要切割工具。',
  'A viable robbery target now that you have a dye pack jammer.': '有了染料包干扰器后，这里值得一抢。',
  'Large bank with marked bills on site.': '大型银行，现场有标记钞票。',
  'Small bank with marked bills on site.': '小型银行，现场有标记钞票。',
  'Loan store with marked bills on site.': '贷款店，现场有标记钞票。',
  'Ammu-Nation distributor that stocks guns, mods, ammo, and equipment.': '武装国度经销商，卖枪械、配件、弹药和装备。',
  'Garage offering repairs and resprays to lower recognition.': '提供维修和喷漆的车库，喷漆能降低被认出的概率。',
  'They also buy and register vehicles with standard trackers.': '这里也收购并登记带标准追踪器的车辆。',
  'Pawn shop that buys collectibles, like cards, doubloons and meteorites.': '典当行，收购收藏卡、达布隆硬币、陨石等收集品。',
  'Electronics shop selling headphones, earbuds, and phone cases.': '电子产品店，卖耳机、耳塞和手机壳。',
  'Liquor store selling beer, snacks, and smokes.': '酒铺，卖啤酒、零食和香烟。',
  'Clothing store specializing in denim, selling everyday attire, footwear, and accessories.': '主打牛仔的服装店，卖日常服装、鞋和配饰。',
  'Retail chain selling athletic clothing, footwear, and accessories.': '连锁零售店，卖运动服装、鞋和配饰。',
  'Shoe store specializing in sneakers and accessories.': '主打运动鞋和配饰的鞋店。',
  'Small, high-end jewelry store with luxury pieces for wealthy clientele.': '小型高端珠宝店，卖奢侈珠宝，客户非富即贵。',
  'A meteorite fragment lying on the ground.': '一块躺在地上的陨石碎片。',
  'Scan it with WAiNK.': '用 WAiNK 扫描它。',
  'Scan it with the WAiNK app (a path tag, not a real manhole cover).': '用 WAiNK 应用扫描（这是步道标记，不是真井盖）。',
  'Its position is estimated from the trailers and screenshots.': '位置是根据预告片和截图估算的。',
  'An attorney asks for pills.': '一名律师向你要药丸。',
  'If you give him pills, he gives you legal advice.': '给他药丸，他会给你法律建议。',
  'A snake comes out of the trunk of the car.': '一条蛇从汽车后备箱里钻出来。',
  'Meditate once as Jason and once as Lucia.': '杰森和露西娅各冥想一次。',
  'The circles are approximate: Bret marks the exact search areas on the map once he sends the deck.':
    '圈是大致范围：布雷特发来牌组后，会在地图上标出确切搜索区。',
  'Drive-thru car wash that offers a quick in-and-out service.': '免下车洗车店，快进快出。',
  'A clothes free resort': '一座天体度假村。',
  'Found on the side of the diner': '在餐馆侧面。',
};

/** 短语词典（长短语优先替换） */
const PHRASES: [string, string][] = [
  ['real-life counterpart', '现实原型'], ['cut-off tool', '切割工具'], ['dye pack jammer', '染料包干扰器'],
  ['marked bills', '标记钞票'], ['collectible card', '收藏卡'], ['hidden package', '隐藏包裹'],
  ['yellow loot box', '黄色战利品箱'], ['loot box', '战利品箱'], ['metal detector', '金属探测器'],
  ['scuba gear', '潜水装备'], ['parking lot', '停车场'], ['parking garage', '停车楼'],
  ['gas station', '加油站'], ['convenience store', '便利店'], ['liquor store', '酒铺'],
  ['pawn shop', '典当行'], ['clothing store', '服装店'], ['shoe store', '鞋店'],
  ['jewelry store', '珠宝店'], ['electronics shop', '电子产品店'], ['phone store', '手机店'],
  ['hair salon', '理发店'], ['tattoo parlour', '纹身店'], ['fire station', '消防站'],
  ['police station', '警察局'], ['bus stop', '公交站'], ['ev charger', '电动车充电桩'],
  ['charging station', '充电站'], ['street food', '街头小吃'], ['food truck', '餐车'],
  ['strip club', '脱衣舞俱乐部'], ['night club', '夜店'], ['nightclub', '夜店'],
  ['swimming pool', '游泳池'], ['front door', '前门'], ['back door', '后门'], ['side door', '侧门'],
  ['front yard', '前院'], ['back yard', '后院'], ['backyard', '后院'], ['front porch', '前廊'],
  ['living room', '客厅'], ['bedroom', '卧室'], ['bathroom', '浴室'], ['kitchen', '厨房'],
  ['dining room', '餐厅'], ['storage room', '储藏室'], ['control room', '控制室'],
  ['second floor', '二楼'], ['third floor', '三楼'], ['first floor', '一楼'], ['ground floor', '一楼'],
  ['top floor', '顶层'], ['roof terrace', '屋顶露台'], ['water tower', '水塔'], ['watchtower', '瞭望塔'],
  ['lighthouse', '灯塔'], ['billboard', '广告牌'], ['dumpster', '垃圾箱'], ['phone box', '电话亭'],
  ['mailbox', '邮箱'], ['vending machine', '自动售货机'], ['atm machine', 'ATM 机'],
  ['shipping container', '集装箱'], ['container', '集装箱'], ['wooden crate', '木箱'], ['crate', '板条箱'],
  ['pickup truck', '皮卡'], ['sports car', '跑车'], ['police car', '警车'], ['fire truck', '消防车'],
  ['tow truck', '拖车'], ['garbage truck', '垃圾车'], ['ice cream truck', '冰淇淋车'],
  ['in front of', '在……前面'], ['at the top of', '在……顶部'], ['on top of', '在……顶上'],
  ['at the bottom of', '在……底部'], ['at the end of', '在……尽头'], ['at the back of', '在……后面'],
  ['next to', '在……旁边'], ['beside', '在……旁边'], ['behind', '在……后面'], ['underneath', '在……下面'],
  ['under', '在……下面'], ['inside', '在……里面'], ['outside', '在……外面'], ['between', '在……之间'],
  ['near', '在……附近'], ['across from', '在……对面'], ['opposite', '在……对面'],
  ['on the roof', '在屋顶上'], ['on the rooftop', '在屋顶上'], ['on the ground', '在地上'],
  ['on the floor', '在地板上'], ['on the table', '在桌子上'], ['on the wall', '在墙上'],
  ['on the beach', '在海滩上'], ['on the dock', '在码头上'], ['on the pier', '在栈桥上'],
  ['in the water', '在水里'], ['under water', '在水下'], ['underwater', '水下'],
  ['no code needed', '无需密码'], ['needs a code', '需要密码'], ['need a code', '需要密码'],
  ['random contents', '内容随机'], ['can contain', '可能装有'], ['contains', '装有'],
  ['break it open', '砸开它'], ['open it', '打开它'], ['dig it up', '把它挖出来'], ['dig up', '挖出'],
  ['pick up', '拾取'], ['look for', '寻找'], ['watch out for', '小心'], ['be careful', '小心'],
  ['only appears', '只出现'], ['appears at night', '夜里出现'], ['during the day', '白天'],
  ['at night', '夜里'], ['in the morning', '早上'], ['in the evening', '傍晚'],
  ['after finishing the story', '通关后'], ['after the story', '剧情结束后'],
  ['estimated from the trailers', '根据预告片估算'],
];

/** 单词词典（地点/物件/动作高频词） */
const WORDS: Record<string, string> = {
  roof: '屋顶', rooftop: '屋顶', garage: '车库', house: '房子', building: '建筑', tower: '塔', bridge: '桥',
  dock: '码头', pier: '栈桥', beach: '海滩', island: '岛', water: '水', sea: '海', ocean: '海洋',
  river: '河', lake: '湖', swamp: '沼泽', bay: '海湾', shore: '岸边', coast: '海岸', port: '港口',
  marina: '游艇码头', boat: '船', ship: '船', wreck: '沉船', car: '汽车', truck: '卡车', van: '厢式货车',
  bike: '摩托车', bicycle: '自行车', plane: '飞机', helicopter: '直升机', trailer: '拖车', bus: '公交车',
  train: '火车', station: '站', airport: '机场', hangar: '机库', helipad: '停机坪', road: '路',
  street: '街', alley: '小巷', sidewalk: '人行道', driveway: '车道', parking: '停车场', yard: '院子',
  garden: '花园', park: '公园', tree: '树', grass: '草地', rock: '岩石', cliff: '悬崖', cave: '洞穴',
  mountain: '山', hill: '小山', forest: '森林', field: '田野', farm: '农场', barn: '谷仓',
  warehouse: '仓库', factory: '工厂', office: '办公室', store: '商店', shop: '商店', market: '市场',
  mall: '商场', hotel: '酒店', motel: '汽车旅馆', resort: '度假村', restaurant: '餐厅', diner: '小餐馆',
  cafe: '咖啡馆', bar: '酒吧', club: '俱乐部', gym: '健身房', school: '学校', hospital: '医院',
  church: '教堂', prison: '监狱', bank: '银行', vault: '金库', safe: '保险箱', door: '门', gate: '大门',
  fence: '围栏', wall: '墙', window: '窗户', stairs: '楼梯', staircase: '楼梯', elevator: '电梯',
  balcony: '阳台', porch: '门廊', terrace: '露台', pool: '泳池', floor: '楼层', room: '房间',
  hallway: '走廊', corridor: '走廊', basement: '地下室', attic: '阁楼', shed: '棚屋', cabin: '小木屋',
  apartment: '公寓', mansion: '豪宅', villa: '别墅', trailer2: '拖车房', table: '桌子', desk: '书桌',
  chair: '椅子', couch: '沙发', bed: '床', shelf: '货架', shelves: '货架', counter: '柜台',
  fridge: '冰箱', toilet: '厕所', shower: '淋浴间', closet: '壁橱', locker: '储物柜', box: '箱子',
  bag: '袋子', wallet: '钱包', cash: '现金', money: '钱', jewelry: '珠宝', gold: '金子', card: '卡片',
  cards: '卡片', magazine: '杂志', book: '书', comic: '漫画', bottle: '瓶子', can: '罐子',
  weapon: '武器', gun: '枪', rifle: '步枪', pistol: '手枪', shotgun: '霰弹枪', knife: '刀',
  bat: '球棒', ammo: '弹药', armor: '防弹衣', pills: '药丸', drugs: '毒品', weed: '大麻',
  snake: '蛇', dog: '狗', cat: '猫', alligator: '短吻鳄', crocodile: '鳄鱼', shark: '鲨鱼',
  fish: '鱼', bird: '鸟', flamingo: '火烈鸟', flamingos: '火烈鸟', horse: '马', deer: '鹿',
  man: '男人', woman: '女人', guy: '家伙', girl: '女孩', boy: '男孩', people: '人们', person: '人',
  driver: '司机', lawyer: '律师', attorney: '律师', cop: '警察', cops: '警察', police: '警察',
  guard: '守卫', guards: '守卫', gang: '帮派', member: '成员', members: '成员', owner: '店主',
  customer: '顾客', worker: '工人', homeless: '流浪汉', drunk: '醉汉', tourist: '游客',
  north: '北', south: '南', east: '东', west: '西', left: '左', right: '右', front: '前面',
  back: '后面', top: '顶部', bottom: '底部', middle: '中间', center: '中心', corner: '角落',
  edge: '边缘', side: '侧面', end: '尽头', entrance: '入口', exit: '出口', upstairs: '楼上',
  downstairs: '楼下', outside: '外面', inside: '里面', nearby: '附近', hidden: '隐藏的',
  abandoned: '废弃的', locked: '锁着的', open: '打开', closed: '关着的', small: '小的', large: '大的',
  big: '大的', little: '小的', old: '旧的', new: '新的', white: '白色', black: '黑色', red: '红色',
  blue: '蓝色', green: '绿色', yellow: '黄色', pink: '粉色', purple: '紫色', orange: '橙色',
  wooden: '木制的', metal: '金属的', unique: '独特的', rare: '稀有的', random: '随机的',
  custom: '定制的', standard: '标准的', luxury: '奢侈的', collectible: '收藏品', meteorite: '陨石',
  fragment: '碎片', doubloon: '达布隆硬币', treasure: '宝藏', treasures: '宝藏', watch: '手表',
  clothing: '服装', clothes: '衣服', shoes: '鞋', footwear: '鞋类', accessories: '配饰',
  headphones: '耳机', earbuds: '耳塞', phone: '手机', computer: '电脑', note: '纸条', sign: '招牌',
  billboard: '广告牌', statue: '雕像', sculpture: '雕塑', mural: '壁画', graffiti: '涂鸦',
  art: '艺术', painting: '画作', photo: '照片', picture: '图片', poster: '海报',
  challenge: '挑战', race: '竞速', jump: '跳跃', jumps: '跳跃', stunt: '特技', flight: '飞行',
  mission: '任务', event: '事件', robbery: '抢劫', rob: '抢劫', steal: '偷', shoot: '开枪',
  shot: '射击', kill: '杀死', fight: '打斗', chase: '追赶', follow: '跟随', help: '帮忙',
  give: '给', gives: '给', take: '拿走', takes: '拿走', buy: '买', sell: '卖', selling: '出售',
  offering: '提供', repair: '维修', repairs: '维修', respray: '喷漆', resprays: '喷漆',
  register: '登记', tracker: '追踪器', trackers: '追踪器', recognition: '被认出的概率',
  dive: '潜水', swim: '游泳', climb: '攀爬', drive: '开车', ride: '骑行', walk: '走路',
  run: '跑', stand: '站', sit: '坐', wait: '等待', look: '看', see: '看见', find: '找到',
  found: '位于', located: '位于', parked: '停放着', spawns: '刷新', spawn: '刷新', appears: '出现',
  discovered: '被发现', unlocked: '已解锁', finish: '完成', complete: '完成', start: '开始',
  enter: '进入', leave: '离开', escape: '逃跑', hide: '躲藏', dig: '挖掘', break: '砸碎',
  scan: '扫描', detector: '探测器', code: '密码', key: '钥匙', tool: '工具', bag2: '包',
  stash: '藏匿物', loot: '战利品', contents: '内容', contain: '装有', needed: '需要', needs: '需要',
  need: '需要', only: '只', also: '也', another: '另一个', other: '其他', same: '相同的',
  different: '不同的', two: '两个', three: '三个', first: '第一', second: '第二', third: '第三',
  one: '一个', both: '两个都', all: '全部', every: '每个', each: '每个', more: '更多',
  about: '大约', around: '周围', across: '穿过', through: '穿过', over: '越过', against: '靠着',
  leaning: '靠着', sitting: '坐着', lying: '躺着', standing: '站着', hanging: '挂着',
  night: '夜里', day: '白天', morning: '早上', evening: '傍晚', daily: '每天',
  area: '区域', spot: '地点', location: '位置', place: '地方', site: '地点', county: '郡',
  city: '城市', town: '小镇', village: '村庄', district: '区', neighborhood: '街区',
  construction: '施工', power: '电力', plant: '工厂', tower2: '塔', crane: '起重机',
  elevator2: '电梯', platform: '平台', deck: '甲板', balcony2: '阳台', stairs2: '楼梯',
};

Object.assign(WORDS, {
  parachute: '降落伞', parachutes: '降落伞', ladder: '梯子', ladders: '梯子', radio: '电台', chest: '箱子',
  walkway: '步道', silo: '筒仓', transmitter: '发射塔', lift: '电梯', access: '入口', camping: '露营',
  silver: '银色', golden: '金色', asks: '向你要', ask: '询问', after: '之后', before: '之前', during: '期间',
  get: '得到', gets: '得到', land: '落地', some: '一些', cocaine: '可卡因', use: '使用', using: '使用',
  vehicle: '载具', vehicles: '载具', chapter: '章节', just: '就', style: '风格', livery: '涂装',
  come: '来', comes: '来', tries: '试图', try: '尝试', seen: '被看见', food: '食物', dead: '死的',
  chain: '连锁', men: '男人们', stop: '停下', away: '离开', level: '等级', bench: '长椅', holds: '装着',
  being: '正在', doors: '门', full: '满的', piece: '碎片', operation: '作业', tells: '告诉', reports: '报告',
  home: '家', move: '移动', focus: '专注', runs: '跑', containers: '集装箱', reach: '到达', cars: '汽车',
  free: '免费的', lot: '场地', unit: '单元', storage: '储藏', boxes: '箱子', fire: '火', rack: '架子',
  among: '在……之中', part: '部分', base: '底部', hear: '听见', too: '也', showing: '展示', bear: '熊',
  who: '谁', body: '身体', close: '靠近', gone: '没了', member: '成员', teller: '柜台', ave: '大道',
  blvd: '大道', hwy: '公路', st: '街', dr: '路', rd: '路', sw: '西南', nw: '西北', ne: '东北', se: '东南',
  very: '非常', way: '路上', several: '几个', northern: '北边的', southern: '南边的', eastern: '东边的',
  western: '西边的', towers: '塔', buildings: '建筑', houses: '房子', rooms: '房间', floors: '楼层',
  safes: '保险箱', bags: '袋子', keys: '钥匙', notes: '纸条', signs: '招牌', trees: '树', rocks: '岩石',
  boats: '船', ships: '船', bikes: '摩托车', trucks: '卡车', vans: '厢式货车', planes: '飞机',
  weapons: '武器', guns: '枪', rifles: '步枪', knives: '刀', tools: '工具', items: '物品', item: '物品',
  reward: '奖励', rewards: '奖励', prize: '奖品', bonus: '奖励', unlock: '解锁', unlocks: '解锁',
  available: '可用', required: '需要', requires: '需要', possible: '可能', probably: '可能',
  estimated: '估算的', approximate: '大致的', exactly: '确切地', exact: '确切的', marked: '标记的',
  painted: '涂漆的', broken: '破损的', damaged: '损坏的', destroyed: '被摧毁的', burning: '燃烧着的',
  sinking: '下沉的', sunken: '沉没的', buried: '埋藏的', dig2: '挖掘', digging: '挖掘',
  fishing: '钓鱼', hunting: '狩猎', racing: '竞速', driving: '驾驶', flying: '飞行', swimming: '游泳',
  diving: '潜水', climbing: '攀爬', jumping: '跳跃', running: '奔跑', walking: '走路',
  animal: '动物', animals: '动物', wildlife: '野生动物', species: '物种', spawn2: '刷新',
  collect: '收集', collecting: '收集', collected: '已收集', complete2: '完成', completed: '已完成',
  progress: '进度', total: '总共', count: '数量', amount: '数量', price: '价格', cost: '费用',
  dollars: '美元', bucks: '美元', percent: '百分比', meters: '米', meter: '米', feet: '英尺',
  seconds: '秒', minutes: '分钟', hours: '小时', days: '天', weeks: '周',
  lookout: '瞭望点', viewpoint: '观景点', scenic: '风景', view: '景色', views: '景色',
  picnic: '野餐', campsite: '营地', campground: '露营地', restroom: '洗手间', bathroom2: '浴室',
  playground: '游乐场', court: '球场', field2: '场地', stadium: '体育场', arena: '竞技场',
  museum: '博物馆', library: '图书馆', theater: '剧院', theatre: '剧院', cinema: '影院',
  gallery: '画廊', monument: '纪念碑', memorial: '纪念地', cemetery: '墓地', grave: '坟墓',
  lighthouse2: '灯塔', pier2: '栈桥', boardwalk: '海滨步道', promenade: '滨海大道',
  intersection: '十字路口', crossing: '路口', corner2: '拐角', block: '街区', avenue: '大道',
  boulevard: '大道', highway: '公路', freeway: '高速公路', expressway: '快速路', bridge2: '桥',
  tunnel: '隧道', overpass: '天桥', underpass: '地下通道', ramp: '匝道', exit2: '出口',
});

Object.assign(WORDS, {
  trunk: '后备箱', main: '主要的', downtown: '市中心', contained: '装在里面', few: '几个', illegal: '非法的',
  pull: '拉', couple: '一对', cigarette: '香烟', above: '上方', far: '远', camp: '营地', kick: '踢',
  range: '靶场', talk: '交谈', time: '时间', which: '哪个', point: '点', lockbox: '锁箱', next: '下一个',
  tattoo: '纹身', final: '最终的', below: '下方', light: '灯光', paint: '油漆', tank: '油罐', past: '经过',
  pickup: '拾取', naked: '裸体的', until: '直到', stolen: '被偷的', golf: '高尔夫', crystal: '水晶',
  sniper: '狙击枪', round: '回合', drug: '毒品', security: '安保', design: '设计', covered: '覆盖着',
  shooting: '射击', sold: '已售出', starts: '开始', packages: '包裹', american: '美国的', jet: '喷气机',
  drop: '掉落', leads: '通向', hot: '热的', shack: '小屋', dirt: '泥土', good: '好的', hit: '击中',
  used: '用过的', looted: '被搜刮的', save: '保存', trash: '垃圾', target: '目标', classic: '经典的',
  goes: '去', along: '沿着', southside: '南区', lab: '实验室', head: '头', advice: '建议', skunk: '臭鼬',
  basketball: '篮球', lifeguard: '救生员', set: '套装', retro: '复古', secret: '秘密', secrets: '秘密',
  easter: '复活节', egg: '彩蛋', eggs: '彩蛋', spawn3: '刷新', respawn: '重生', checkpoint: '检查点',
  finish2: '终点', start2: '起点', route: '路线', path: '小路', trail: '步道', track: '赛道',
  speed: '速度', fast: '快的', slow: '慢的', quick: '快速的', easy: '简单的', hard: '困难的',
  difficult: '困难的', dangerous: '危险的', safe2: '安全的', careful: '小心', warning: '警告',
  notice: '注意', remember: '记住', forget: '忘记', know: '知道', think: '想', want: '想要',
  need2: '需要', like: '喜欢', love: '爱', hate: '讨厌', hope: '希望', wish: '希望',
  money2: '钱', cash2: '现金', rich: '富有的', poor: '贫穷的', expensive: '贵的', cheap: '便宜的',
  buy2: '买', sell2: '卖', trade: '交易', deal: '交易', offer: '提供', offers: '提供',
  service: '服务', services: '服务', business: '生意', company: '公司', industry: '工业',
  industrial: '工业的', commercial: '商业的', residential: '住宅的', rural: '乡村的', urban: '城市的',
  coastal: '沿海的', tropical: '热带的', sandy: '沙质的', rocky: '多岩石的', muddy: '泥泞的',
  shallow: '浅的', deep: '深的', depth: '深度', surface: '水面', bottom2: '水底', shore2: '岸边',
  wave: '海浪', waves: '海浪', tide: '潮汐', current: '水流', stream: '溪流', waterfall: '瀑布',
  pond: '池塘', marsh: '沼泽', wetland: '湿地', swamp2: '沼泽', jungle: '丛林', palm: '棕榈树',
  pine: '松树', oak: '橡树', bush: '灌木丛', bushes: '灌木丛', flower: '花', flowers: '花',
  plant2: '植物', plants: '植物', seed: '种子', fruit: '水果', vegetable: '蔬菜',
});

const KEEP = new Set(['waink', 'scoop', 'atm', 'gta', 'fl', 'usa', 'miami', 'leonida', 'vice', 'jason', 'lucia', 'bret', 'kenton', 'ahol',
  'florida', 'gellhorn', 'ambrosia', 'hamlet', 'capri', 'panama', 'biscayne', 'lento', 'vapid', 'maibatsu', 'fleeca',
  'lombank', 'shorefront', 'pegassi', 'ocelot', 'annabelle', 'effluvia', 'flash', 'kenton\'s', 'san', 'la', 'de',
  'key', 'keys', 'beach', 'city', 'county', 'bay', 'island', 'islands']);

export interface TranslatedDesc { zh: string; fully: boolean; residual: string[] }

function esc(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** 把英文说明翻译成中文：字段→整句→短语→单词，剩余英文词计入 residual */
export function translateDesc(desc: string): TranslatedDesc {
  let s = ` ${desc.trim()} `;
  for (const [re, fn] of FIELDS) {
    s = typeof fn === 'string' ? s.replace(re, ` ${fn} `)
      : s.replace(re, (...args) => ` ${fn(args as unknown as RegExpMatchArray)} `);
  }
  for (const [en, zh] of Object.entries(SENTENCES)) {
    s = s.replace(new RegExp(esc(en), 'gi'), ` ${zh} `);
  }
  const phrases = [...PHRASES].sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of phrases) {
    s = s.replace(new RegExp(`\\b${esc(en)}\\b`, 'gi'), ` ${zh} `);
  }
  s = s.replace(/[A-Za-z][A-Za-z'-]*/g, (w) => {
    const lw = w.toLowerCase().replace(/'s$/, '');
    if (WORDS[lw]) return WORDS[lw];
    if (['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'its', 'this', 'that', 'there', 'here', 'you', 'your', 'he', 'she', 'they', 'them', 'him', 'her', 'his', 'their', 'we', 'i', 'will', 'can', 'could', 'would', 'should', 'may', 'might', 'do', 'does', 'did', 'have', 'has', 'had', 'if', 'when', 'where', 'while', 'then', 'than', 'so', 'as', 'at', 'by', 'for', 'from', 'in', 'into', 'of', 'off', 'on', 'onto', 'out', 'to', 'up', 'down', 'with', 'without', 'and', 'or', 'but', 'not', 'no', 'yes'].includes(lw)) return '';
    return w;
  });
  s = s.replace(/\s+/g, ' ')
    .replace(/\s*;\s*/g, '；')
    .replace(/\s*\.\s*/g, '。')
    .replace(/。+/g, '。')
    .replace(/；+/g, '；')
    .replace(/^[；。\s]+/, '')
    .replace(/([，。；：])\s+/g, '$1')
    .replace(/\s+([，。；：])/g, '$1')
    .replace(/在……/g, '在')
    .trim();
  if (s && !/[。；]$/.test(s)) s += '。';
  const residual = [...new Set((s.match(/[A-Za-z][A-Za-z'-]{2,}/g) || [])
    .map((w) => w.toLowerCase()).filter((w) => !KEEP.has(w)))];
  return { zh: s, fully: residual.length === 0, residual };
}
