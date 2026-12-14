// 《萌屋守卫战 3D精制版 v3》全中文数据表 + 确定性核心逻辑引擎（Lv.1-15炮台/赚钱土豆/照明弹/多种户型房间/AI陪伴/Boss只打有人房）
export const MAPS = [
  { id: 'dorm', name: '温馨宿舍', subtitle: '暖木与奶油薄荷宿舍', gimmick: '控制中心金币 +10%', gimmickKey: 'goldBonus', bossId: 'plushie_butcher' },
  { id: 'bakery', name: '糖果烘焙屋', subtitle: '草莓奶油糖果坊', gimmick: '赚钱土豆产出 +20%', gimmickKey: 'mineBonus', bossId: 'gingerbread_golem' },
  { id: 'castle', name: '玩具城堡', subtitle: '积木童话小堡垒', gimmick: '全炮台射程 +15%', gimmickKey: 'rangeBonus', bossId: 'clockwork_king' },
  { id: 'library', name: '月光图书馆', subtitle: '紫金星光魔法院', gimmick: '电力产出 +25%', gimmickKey: 'powerBonus', bossId: 'shadow_owl' },
  { id: 'observatory', name: '云端天文台', subtitle: '星空云海观星殿', gimmick: '技能冷却 -15% · 奖励 +25%', gimmickKey: 'cdBonus', bossId: 'starlight_phantom' },
];

export const LEVEL_WAVES = [15, 20, 23, 25, 27, 29, 31, 33, 34, 35, 36, 38, 39, 40, 41, 42, 43, 45];

export function getLevelConfig(levelNum) {
  const idx = Math.max(0, Math.min(17, (levelNum | 0) - 1));
  const mapIndex = idx < 3 ? 0 : idx < 7 ? 1 : idx < 11 ? 2 : idx < 15 ? 3 : 4;
  const map = MAPS[mapIndex], waves = LEVEL_WAVES[idx];
  return {
    level: idx + 1, mapIndex, map, waves, waveDurationSec: 30,
    hpScale: 1 + idx * 0.28, dmgScale: 1 + idx * 0.2,
    baseReward: Math.round(520 + idx * 260 + waves * 18),
    minBossesPerWave: idx === 0 ? 1 : 2, maxBossesPerWave: idx === 0 ? 2 : 3, bigBossEvery: idx === 0 ? 5 : 4,
  };
}

export const GOLD_MODES = [
  { id: 'thief', name: '金币大盗冲刺', icon: '💰', desc: '限时3分钟！大量财神布偶怪冲出，打掉狂爆满屏金币！', waves: 6, waveDurationSec: 30, rewardMult: 2.2 },
  { id: 'lucky', name: '幸运惊喜房', icon: '🎰', desc: '每波随机抽爽感Buff（金币×3、免费升炮台、宠物暴走）！', waves: 8, waveDurationSec: 25, rewardMult: 2.0 },
  { id: 'piggy', name: '黄金存钱罐Boss', icon: '🐷', desc: '狂打巨型黄金存钱罐！每打掉1%血立刻爆出大堆金币！', waves: 6, waveDurationSec: 30, rewardMult: 2.5 },
];

export const CHARACTERS = [
  { id: 'wanzi', name: '丸子 (Wanzi)', title: '粉龙守护者', cost: 0, sprite: 'char_wanzi.png', anim: 'anim_char_wanzi.png', passiveName: '粉龙庇佑', passiveDesc: '金币收益 +15%，头顶粉红小龙每4.5秒喷射火球轰击门口 Boss。' },
  { id: 'qingtian', name: '晴天 (Qingtian)', title: '星光闺蜜', cost: 0, sprite: 'char_qingtian.png', anim: 'anim_char_qingtian.png', passiveName: '星光共鸣', passiveDesc: '主动技能冷却 -20%，全房炮台攻速 +12%。' },
  { id: 'tinker', name: '小工匠', title: '机巧大师', cost: 400, sprite: 'char_tinker.png', anim: 'anim_char_tinker.png', passiveName: '精打细算', passiveDesc: '建造与升级炮台费用 -15%，修门效果 +35%。' },
  { id: 'baker', name: '甜点师', title: '糖果大亨', cost: 500, sprite: 'char_baker.png', anim: 'anim_char_baker.png', passiveName: '甜蜜暴富', passiveDesc: '控制台与赚钱土豆产出 +25%，开局多带 40 金币。' },
  { id: 'witch', name: '小女巫', title: '月光术士', cost: 650, sprite: 'char_witch.png', anim: 'anim_char_witch.png', passiveName: '破魔咒印', passiveDesc: '对大小 Boss 伤害 +18%，降低 Boss 治疗阵回血 45%。' },
  { id: 'knight', name: '守护骑士', title: '萌萌铁壁', cost: 800, sprite: 'char_knight.png', anim: 'anim_char_knight.png', passiveName: '圣光门卫', passiveDesc: '防盗门血量 +35%，血量低于 35% 自动触发无敌护盾。' },
];

export const PETS = [
  { id: 'dog', name: '守护小狗', icon: '🐶', cost: 0, sprite: 'pet_dog.png', anim: 'anim_pet_dog.png', role: '控场护门', desc: '汪汪吠叫眩晕门口 Boss 并协助修门，喂粮触发超级护门！' },
  { id: 'cat', name: '招财小猫', icon: '🐱', cost: 350, sprite: 'pet_cat.png', anim: 'anim_pet_cat.png', role: '打怪赚金币', desc: '猫爪连击伤害 Boss 并捡回额外金币，喂粮爆金币雨！' },
  { id: 'dormouse', name: '瞌睡睡鼠', icon: '🐹', cost: 350, sprite: 'pet_dormouse.png', anim: 'anim_pet_dormouse.png', role: '产电增幅', desc: '自动产出电力 ⚡ 并提升全房炮台攻速，喂粮进入闪电超载！' },
];

export const SKILLS = [
  { id: 'overclock', name: '炮台超频', icon: '⚡', cost: 0, cooldown: 20, duration: 6, desc: '全体炮台攻速 +100%，持续 6 秒！' },
  { id: 'flare', name: '星光照明弹', icon: '🏮', cost: 0, cooldown: 22, duration: 7, desc: '发射照明弹照亮全场！全体炮台伤害 +45% 且 Boss 减速 25%，持续 7 秒！' },
  { id: 'freeze', name: '冰棒冻结', icon: '🍦', cost: 200, cooldown: 24, duration: 4, desc: '冻住场上所有 Boss 4 秒，打断攻击！' },
  { id: 'shield', name: '泡泡护盾', icon: '🫧', cost: 280, cooldown: 25, duration: 4.5, desc: '防盗门套上无敌泡泡护盾，4.5 秒免疫伤害！' },
  { id: 'goldrush', name: '糖果暴富', icon: '🍬', cost: 320, cooldown: 26, duration: 0, desc: '立刻获得大量局内金币（随波次成长）！' },
  { id: 'stun', name: '星星眩晕', icon: '⭐', cost: 360, cooldown: 22, duration: 3.5, desc: '降下星光打断 Boss 大招并眩晕 3.5 秒 + 造成伤害！' },
  { id: 'repairburst', name: '紧急满修', icon: '🔧', cost: 320, cooldown: 24, duration: 0, desc: '瞬间恢复防盗门 55% 最大血量！' },
];

export const BUILD_TABS = [
  { id: 'basic', name: '基础' }, { id: 'economy', name: '赚钱' }, { id: 'tech', name: '科技' },
  { id: 'aux', name: '辅助' }, { id: 'amp', name: '增幅' },
];

// Lv.1 → Lv.15 萌萌炮台成长曲线（每级变强 + 色彩升级！）
const TURRET_STATS = Array.from({ length: 15 }, (_, i) => {
  const lv = i + 1;
  return {
    dmg: Math.round(12 * Math.pow(1.68, i)),
    range: +(5.0 + i * 0.28).toFixed(1),
    rate: +(1.1 + i * 0.1).toFixed(2),
    upGold: lv === 15 ? 0 : Math.round(14 * Math.pow(1.72, i)),
    upPower: lv < 4 || lv === 15 ? 0 : Math.round(12 * Math.pow(1.62, i - 3)),
  };
});

// Lv.1 → Lv.12 招财赚钱土豆成长曲线（一路升级不卡级！）
const POTATO_STATS = Array.from({ length: 12 }, (_, i) => {
  const lv = i + 1;
  return {
    goldPerSec: Math.round(6 * Math.pow(1.85, i)),
    upGold: lv === 12 ? 0 : Math.round(45 * Math.pow(1.75, i)),
    upPower: lv < 3 || lv === 12 ? 0 : Math.round(16 * Math.pow(1.6, i - 2)),
  };
});

// Lv.1 → Lv.12 电力发电机成长曲线
const GEN_STATS = Array.from({ length: 12 }, (_, i) => {
  const lv = i + 1;
  return {
    powerPerSec: Math.round(3 * Math.pow(1.75, i)),
    upGold: lv === 12 ? 0 : Math.round(140 * Math.pow(1.72, i)),
    upPower: 0,
  };
});

export const BUILDINGS = {
  turret: { id: 'turret', tab: 'basic', name: '萌萌炮台', icon: '🔫', gold: 8, power: 0, maxCount: 26, maxLevel: 15, desc: '自动攻击 Boss，可一路升到 Lv.15 彩虹星耀炮！', stats: TURRET_STATS },
  generator: { id: 'generator', tab: 'basic', name: '电力发电机', icon: '🔋', gold: 120, power: 0, maxCount: 10, maxLevel: 12, desc: '每秒产电力 ⚡，可升至 Lv.12 星光反应堆！', stats: GEN_STATS },
  repair: { id: 'repair', tab: 'basic', name: '自动维修站', icon: '🛠️', gold: 0, power: 48, maxCount: 4, maxLevel: 5, desc: '每秒自动修复防盗门血量（可升至 Lv.5）', stats: [{ healPct: 0.02, upGold: 0, upPower: 96 }, { healPct: 0.035, upGold: 0, upPower: 192 }, { healPct: 0.05, upGold: 0, upPower: 384 }, { healPct: 0.07, upGold: 0, upPower: 768 }, { healPct: 0.095, upGold: 0, upPower: 0 }] },
  crate: { id: 'crate', tab: 'basic', name: '支援宝箱', icon: '🎁', gold: 35, power: 0, maxCount: 4, maxLevel: 1, desc: '立即开启获得随机惊喜补给（金币/电力/免费Lv.2炮台）', instant: true },
  potato: { id: 'potato', tab: 'economy', name: '招财赚钱土豆', icon: '🥔', gold: 30, power: 0, maxCount: 8, maxLevel: 12, desc: '超萌黄金土豆！每秒狂产金币，一路升到 Lv.12 彩虹宝库！', stats: POTATO_STATS },
  mine1: { id: 'mine1', tab: 'economy', name: '铜币矿机', icon: '🪙', gold: 0, power: 96, maxCount: 6, maxLevel: 1, goldPerSec: 12, desc: '每秒自动产出 12 金币（消耗电力）' },
  mine2: { id: 'mine2', tab: 'economy', name: '银币矿机', icon: '💰', gold: 0, power: 384, maxCount: 4, maxLevel: 1, goldPerSec: 48, desc: '每秒自动产出 48 金币（消耗电力）' },
  mine3: { id: 'mine3', tab: 'economy', name: '钻石金库', icon: '💎', gold: 0, power: 1200, maxCount: 3, maxLevel: 1, goldPerSec: 180, desc: '每秒自动产出 180 金币（消耗电力）' },
  stunner: { id: 'stunner', tab: 'tech', name: '震荡仪', icon: '📡', gold: 0, power: 80, maxCount: 1, maxLevel: 1, desc: 'Boss 放技能时 35% 概率眩晕 3 秒' },
  shield_gen: { id: 'shield_gen', tab: 'tech', name: '能量护盾仪', icon: '🛡️', gold: 0, power: 110, maxCount: 1, maxLevel: 1, desc: '门血量 <30% 触发 3 秒无敌护盾（冷却25s）' },
  ac: { id: 'ac', tab: 'tech', name: '寒冰空调', icon: '❄️', gold: 0, power: 200, maxCount: 1, maxLevel: 1, desc: '降低撞门 Boss 25% 攻速' },
  net: { id: 'net', tab: 'aux', name: '捕兽网', icon: '🕸️', gold: 0, power: 300, maxCount: 1, maxLevel: 1, desc: '100% 网住逃跑回血的 Boss 3 秒' },
  thorns: { id: 'thorns', tab: 'aux', name: '反伤荆棘', icon: '🌵', gold: 0, power: 300, maxCount: 1, maxLevel: 1, desc: 'Boss 撞门时每秒受 1.5% 最大血量反伤' },
  laser: { id: 'laser', tab: 'aux', name: '终结激光', icon: '🔦', gold: 0, power: 850, maxCount: 1, maxLevel: 1, desc: 'Boss 血量 <35% 直接造成 20% 最大血量伤害' },
  scope: { id: 'scope', tab: 'amp', name: '超级瞄准镜', icon: '🎯', gold: 0, power: 220, maxCount: 1, maxLevel: 1, desc: '全房炮台射程 +25%' },
  core: { id: 'core', tab: 'amp', name: '能量核心', icon: '🔮', gold: 0, power: 540, maxCount: 1, maxLevel: 1, desc: '全房炮台攻击力 +35%' },
  radar: { id: 'radar', tab: 'amp', name: '加速雷达', icon: '📶', gold: 0, power: 880, maxCount: 1, maxLevel: 1, desc: '全房炮台攻速 +50%' },
};

// Lv.1 → Lv.15 控制台 & 防盗门
export const DESK_LEVELS = Array.from({ length: 15 }, (_, i) => ({
  goldPerSec: Math.round(2 * Math.pow(1.75, i)),
  upGold: i === 14 ? 0 : Math.round(24 * Math.pow(1.72, i)),
  upPower: i < 4 || i === 14 ? 0 : Math.round(24 * Math.pow(1.65, i - 4)),
}));
export const DOOR_LEVELS = Array.from({ length: 15 }, (_, i) => ({
  hp: Math.round(90 * Math.pow(1.72, i)),
  upGold: i === 14 ? 0 : Math.round(16 * Math.pow(1.7, i)),
  upPower: i < 4 || i === 14 ? 0 : Math.round(20 * Math.pow(1.65, i - 4)),
}));

export const SMALL_BOSSES = [
  { id: 'goblin', name: '捣蛋哥布林', hp: 150, dmg: 11, speed: 0.095, scale: 0.85, goldDrop: 26, trait: 'fast' },
  { id: 'slime', name: '布丁史莱姆', hp: 240, dmg: 9, speed: 0.065, scale: 0.92, goldDrop: 30, trait: 'tank' },
  { id: 'imp', name: '火花小鬼', hp: 170, dmg: 12, speed: 0.085, scale: 0.82, goldDrop: 28, trait: 'drain' },
  { id: 'mini_plush', name: '迷你布偶熊', hp: 210, dmg: 14, speed: 0.075, scale: 0.9, goldDrop: 32, trait: 'burst' },
  { id: 'bat', name: '暗影小蝙蝠', hp: 160, dmg: 10, speed: 0.105, scale: 0.8, goldDrop: 26, trait: 'flee' },
];

export const BIG_BOSSES = {
  plushie_butcher: { id: 'plushie_butcher', name: '布偶电锯熊', hp: 900, dmg: 26, speed: 0.072, scale: 1.4, goldDrop: 130, skillName: '狂暴电锯斩' },
  gingerbread_golem: { id: 'gingerbread_golem', name: '姜饼巨人', hp: 1100, dmg: 32, speed: 0.062, scale: 1.5, goldDrop: 150, skillName: '糖霜重锤' },
  clockwork_king: { id: 'clockwork_king', name: '发条国王', hp: 1300, dmg: 35, speed: 0.068, scale: 1.48, goldDrop: 170, skillName: '发条超载' },
  shadow_owl: { id: 'shadow_owl', name: '暗影猫头鹰', hp: 1480, dmg: 37, speed: 0.076, scale: 1.48, goldDrop: 190, skillName: '月蚀吸能' },
  starlight_phantom: { id: 'starlight_phantom', name: '星光幻影王', hp: 1800, dmg: 42, speed: 0.08, scale: 1.55, goldDrop: 230, skillName: '星陨瞬移' },
  golden_piggy: { id: 'golden_piggy', name: '黄金存钱罐王', hp: 2600, dmg: 14, speed: 0.055, scale: 1.65, goldDrop: 320, skillName: '金币喷泉' },
  gold_thief: { id: 'gold_thief', name: '财神布偶怪', hp: 200, dmg: 5, speed: 0.095, scale: 0.95, goldDrop: 95, skillName: '溜之大吉' },
};

export const SHOP_ITEMS = [
  { id: 'start_gold', name: '招财金猪挂件', icon: '🐷', cost: 220, maxLv: 5, desc: '每级开局额外 +40 局内金币' },
  { id: 'door_alloy', name: '钛合金门芯', icon: '🚪', cost: 260, maxLv: 5, desc: '每级防盗门最大血量 +15%' },
  { id: 'turret_chip', name: '超载火力芯片', icon: '🔥', cost: 300, maxLv: 5, desc: '每级全炮台攻击力 +12%' },
  { id: 'power_cell', name: '便携蓄电池', icon: '⚡', cost: 260, maxLv: 5, desc: '每级开局自带 +35 电力' },
  { id: 'coin_magnet', name: '金币暴击徽章', icon: '✨', cost: 340, maxLv: 5, desc: '每级通关/结算金币额外 +20%' },
];

// 6间不同户型 + 自带不同免费重要物件！
export const ROOM_PRESETS = [
  { id: 0, label: '经典维修室', shape: 'classic', giftType: 'repair', giftName: '免费维修站', giftIcon: '🛠️', blocked: [] },
  { id: 1, label: 'L型火力房', shape: 'l_left', giftType: 'turret', giftName: '免费Lv.2炮台', giftIcon: '🔫', giftLevel: 2, blocked: [[0,0],[1,0],[0,1]] },
  { id: 2, label: '双柱能源房', shape: 'pillars', giftType: 'generator', giftName: '免费发电机', giftIcon: '🔋', blocked: [[1,3],[4,3]] },
  { id: 3, label: '拱门冷气房', shape: 'arch', giftType: 'ac', giftName: '免费寒冰空调', giftIcon: '❄️', blocked: [[0,0],[5,0]] },
  { id: 4, label: '反L土豆房', shape: 'l_right', giftType: 'potato', giftName: '免费赚钱土豆', giftIcon: '🥔', giftLevel: 2, blocked: [[4,0],[5,0],[5,1]] },
  { id: 5, label: '堡垒护盾房', shape: 'fort', giftType: 'shield_gen', giftName: '免费护盾仪', giftIcon: '🛡️', blocked: [[0,0],[5,0],[0,6],[5,6]] },
];

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };
export const config = { W: 20, H: 32, roomCols: 6, roomRows: 7, bossCap: 12, countdownSec: 30, repairCooldownSec: 18, petFoodGoldCost: 45, petFoodDurationSec: 10 };

function rand(state) {
  let t = (state.seed = (state.seed + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function buildRoomsLayout() {
  const rooms = [], leftX = 1, rightX = 13, rowYs = [2, 12, 22];
  for (let i = 0; i < 6; i++) {
    const rx = i % 2 === 0 ? leftX : rightX, rz = rowYs[Math.floor(i / 2)], preset = ROOM_PRESETS[i], cells = [];
    const blockedSet = new Set((preset.blocked || []).map(([c, r]) => `${c},${r}`));
    for (let r = 0; r < config.roomRows; r++) {
      for (let c = 0; c < config.roomCols; c++) {
        cells.push({ col: c, row: r, blocked: blockedSet.has(`${c},${r}`), building: null });
      }
    }
    const giftIdx = 2 * config.roomCols + 4;
    cells[giftIdx].building = { type: preset.giftType, level: preset.giftLevel || 1, fireCd: 0, aimAngle: 0, isGift: true };
    rooms.push({
      id: i, label: preset.label, shape: preset.shape, giftName: preset.giftName, giftIcon: preset.giftIcon,
      x: rx, z: rz, w: config.roomCols, h: config.roomRows,
      doorX: rx + 3, doorZ: rz + 7, deskCol: 2, deskRow: 1, deskX: rx + 2.5, deskZ: rz + 1.5,
      ownerId: null, ownerName: null, isPlayer: false, isCoop: false,
      gold: 60, power: 0, deskLevel: 1, doorLevel: 1, doorHp: DOOR_LEVELS[0].hp, doorMaxHp: DOOR_LEVELS[0].hp,
      doorShake: 0, shieldUntil: 0, techShieldCd: 0, cells, alive: true, aiThinkCd: 45,
    });
  }
  return rooms;
}

function getCharacter(id) { return CHARACTERS.find(c => c.id === id) || CHARACTERS[0]; }

function isBlockedByWall(rooms, nx, nz) {
  const pad = 0.35;
  for (const r of rooms) {
    if (!(nx > r.x - pad && nx < r.x + r.w + pad && nz > r.z - pad && nz < r.z + r.h + pad)) continue;
    if (Math.abs(nz - r.z) < pad || Math.abs(nx - r.x) < pad || Math.abs(nx - (r.x + r.w)) < pad) return true;
    if (Math.abs(nz - (r.z + r.h)) < pad && (Math.abs(nx - r.doorX) >= 0.85 || r.ownerId !== null)) return true;
  }
  return false;
}

export function setup(ctx, players, options = {}) {
  const id = (players && players[0]) || 'player-1';
  const mode = options.mode === 'gold' ? 'gold' : 'level';
  const goldModeId = options.goldModeId || 'thief';
  const levelNum = Math.max(1, Math.min(18, options.level || 1));
  const lvCfg = getLevelConfig(levelNum);
  const gMode = GOLD_MODES.find(g => g.id === goldModeId) || GOLD_MODES[0];
  const charId = options.charId || 'wanzi';
  const customName = options.customName || getCharacter(charId).name;
  const petId = options.petId || 'dog';
  const petLevel = Math.max(1, options.petLevel || 1);
  const aiCount = Math.max(0, Math.min(5, options.aiCount !== undefined ? options.aiCount : 2));
  const skills = Array.isArray(options.skills) && options.skills.length === 2 ? options.skills : ['overclock', 'flare'];
  const shop = options.shop || {};
  const mapIndex = options.mapIndex !== undefined ? options.mapIndex : lvCfg.mapIndex;
  const map = MAPS[mapIndex] || lvCfg.map;
  const totalWaves = mode === 'gold' ? gMode.waves : lvCfg.waves;
  const waveDurationSec = mode === 'gold' ? gMode.waveDurationSec : lvCfg.waveDurationSec;

  return {
    selfId: id, mode, goldModeId, level: levelNum, mapIndex, mapId: map.id, mapName: map.name,
    charId, petId, petLevel, aiCount, skills, shop, speedMult: 1,
    phase: 'playing', subPhase: 'countdown', result: null, lossReason: null,
    countdownTicks: config.countdownSec * meta.tickRate,
    wave: 0, wavesCleared: 0, totalWaves,
    waveTicksLeft: waveDurationSec * meta.tickRate, waveDurationTicks: waveDurationSec * meta.tickRate,
    baseReward: mode === 'gold' ? Math.round(lvCfg.baseReward * gMode.rewardMult) : lvCfg.baseReward,
    earnedMetaCoins: 0, bonusGoldCollected: 0, piggyDamageDealt: 0, luckyBuff: null,
    flareUntil: 0, screenShake: 0,
    score: 0, kills: 0, tick: ctx.tick || 0, startTick: ctx.tick || 0, serial: 0,
    seed: (options.seed || 20261213) >>> 0,
    rooms: buildRoomsLayout(), healPads: [{ x: 10, z: 10.2 }, { x: 10, z: 20.2 }],
    players: {
      [id]: {
        id, name: customName, x: 10, z: 10.5, dx: 0, dz: 0, facing: 0, connected: true,
        roomId: null, insideRoomId: null, charId, petId, petX: 10.8, petZ: 10.8,
        petSuperUntil: 0, petActionCd: 60, dragonCd: 135, repairCd: 0, skillCds: [0, 0], overclockUntil: 0,
      },
    },
    bosses: [], projectiles: [], events: [], coopPartner: options.coopPartner || null,
  };
}

function pushEvent(state, kind, x, z, extra = {}) {
  state.events.push({ id: ++state.serial, kind, x, z, tick: state.tick, ...extra });
  if (state.events.length > 80) state.events.shift();
}
function getPlayerRoom(state) { const p = state.players[state.selfId]; return p && p.roomId !== null ? (state.rooms[p.roomId] || null) : null; }
function applyRoomBonuses(state, room, isPlayer) {
  const char = isPlayer ? getCharacter(state.charId) : CHARACTERS[2];
  const shop = isPlayer ? (state.shop || {}) : {};
  const doorMult = 1 + (shop.door_alloy || 0) * 0.15 + (char.id === 'knight' ? 0.35 : 0);
  room.doorMaxHp = Math.round(DOOR_LEVELS[room.doorLevel - 1].hp * doorMult);
  room.doorHp = room.doorMaxHp;
  room.gold = 70 + (isPlayer ? (shop.start_gold || 0) * 40 + (char.id === 'baker' ? 40 : 0) : 20);
  room.power = isPlayer ? (shop.power_cell || 0) * 35 : 0;
}
function claimRoom(state, roomId, ownerId, ownerName, isPlayer) {
  const room = state.rooms[roomId]; if (!room || room.ownerId !== null) return false;
  room.ownerId = ownerId; room.ownerName = ownerName; room.isPlayer = isPlayer;
  applyRoomBonuses(state, room, isPlayer);
  if (isPlayer) {
    const p = state.players[state.selfId];
    p.roomId = roomId; p.x = room.deskX; p.z = room.deskZ - 0.35;
    p.petX = room.deskX + 1.1; p.petZ = room.deskZ + 0.1;
    pushEvent(state, 'claim', p.x, p.z, { roomId, gift: room.giftName });
  }
  return true;
}
function getRoomBuffs(state, room) {
  let rangeMult = 1, dmgMult = 1, rateMult = 1, goldPerSec = 0, powerPerSec = 0, healPct = 0;
  let hasStunner = false, hasShieldGen = false, hasAC = false, hasNet = false, hasThorns = false, hasLaser = false;
  const map = MAPS[state.mapIndex] || MAPS[0];
  if (map.gimmickKey === 'rangeBonus') rangeMult += 0.15;
  if (state.tick < state.flareUntil) dmgMult += 0.45;
  for (const c of room.cells) {
    const b = c.building; if (!b) continue;
    const def = BUILDINGS[b.type]; if (!def) continue;
    if (b.type === 'generator') powerPerSec += def.stats[Math.min(def.stats.length - 1, b.level - 1)].powerPerSec;
    else if (b.type === 'potato') goldPerSec += def.stats[Math.min(def.stats.length - 1, b.level - 1)].goldPerSec;
    else if (b.type === 'repair') healPct += def.stats[Math.min(def.stats.length - 1, b.level - 1)].healPct;
    else if (b.type === 'mine1' || b.type === 'mine2' || b.type === 'mine3') goldPerSec += def.goldPerSec;
    else if (b.type === 'stunner') hasStunner = true;
    else if (b.type === 'shield_gen') hasShieldGen = true;
    else if (b.type === 'ac') hasAC = true;
    else if (b.type === 'net') hasNet = true;
    else if (b.type === 'thorns') hasThorns = true;
    else if (b.type === 'laser') hasLaser = true;
    else if (b.type === 'scope') rangeMult += 0.25;
    else if (b.type === 'core') dmgMult += 0.35;
    else if (b.type === 'radar') rateMult += 0.5;
  }
  if (room.isPlayer) {
    const p = state.players[state.selfId], char = getCharacter(state.charId), shop = state.shop || {};
    dmgMult += (shop.turret_chip || 0) * 0.12;
    if (char.id === 'qingtian') rateMult += 0.12;
    if (char.id === 'witch') dmgMult += 0.18;
    if (state.petId === 'dormouse') { powerPerSec += 1 + state.petLevel * 0.6; rateMult += 0.08 + state.petLevel * 0.03; if (state.tick < p.petSuperUntil) rateMult += 0.4; }
    if (state.tick < p.overclockUntil) rateMult += 1.0;
    if (state.luckyBuff === 'pet_frenzy') rateMult += 0.5;
  }
  if (map.gimmickKey === 'mineBonus') goldPerSec *= 1.2;
  if (map.gimmickKey === 'powerBonus') powerPerSec *= 1.25;
  if (room.isPlayer && state.charId === 'baker') goldPerSec *= 1.25;
  return { rangeMult, dmgMult, rateMult, goldPerSec, powerPerSec, healPct, hasStunner, hasShieldGen, hasAC, hasNet, hasThorns, hasLaser };
}
function getBuildCost(state, room, type) {
  const def = BUILDINGS[type]; if (!def) return null;
  let gold = def.gold || 0; const power = def.power || 0;
  if (room.isPlayer && state.charId === 'tinker' && type === 'turret') gold = Math.max(1, Math.round(gold * 0.85));
  return { gold, power };
}
function countBuildingType(room, type) { let n = 0; for (const c of room.cells) if (c.building && c.building.type === type) n++; return n; }

export function validateAction(state, playerId, action) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return true;
  if (state.result) return false;
  if (action.type === 'move') return Number.isFinite(action.dx) && Number.isFinite(action.dz);
  if (action.type === 'claim_room') return Number.isInteger(action.roomId) && action.roomId >= 0 && action.roomId < 6;
  if (action.type === 'skip_countdown') return state.subPhase === 'countdown' && state.players[playerId].roomId !== null;
  if (action.type === 'build') return typeof action.buildingType === 'string' && Number.isInteger(action.col) && Number.isInteger(action.row);
  if (action.type === 'upgrade_cell' || action.type === 'demolish_cell') return Number.isInteger(action.col) && Number.isInteger(action.row);
  if (action.type === 'upgrade_desk' || action.type === 'upgrade_door' || action.type === 'repair' || action.type === 'feed_pet' || action.type === 'toggle_speed') return true;
  if (action.type === 'use_skill') return action.slot === 0 || action.slot === 1;
  if (action.type === 'coop_gift') return Number.isFinite(action.amount) && action.amount > 0;
  return false;
}

function startCombatPhase(state) {
  if (state.subPhase === 'combat') return;
  state.subPhase = 'combat';
  const p = state.players[state.selfId];
  if (p.roomId === null) {
    const free = state.rooms.find(r => r.ownerId === null);
    if (free) claimRoom(state, free.id, p.id, p.name, true);
  }
  const aiNames = ['晴天(AI)', '小工匠(AI)', '甜点师(AI)', '小女巫(AI)', '守护骑士(AI)'];
  let spawned = 0;
  for (const r of state.rooms) {
    if (spawned >= state.aiCount) break;
    if (r.ownerId === null) { claimRoom(state, r.id, `ai-${r.id}`, aiNames[spawned % aiNames.length], false); spawned++; }
  }
  spawnWave(state);
}

function spawnOneBoss(state, template, isBig, waveScale, preferPlayer = false) {
  const lvCfg = getLevelConfig(state.level);
  const hp = Math.round(template.hp * lvCfg.hpScale * waveScale);
  const dmg = Math.round(template.dmg * lvCfg.dmgScale * (1 + (state.wave - 1) * 0.08));
  const pRoom = getPlayerRoom(state);
  const spawnX = preferPlayer && pRoom ? pRoom.doorX + (rand(state) - 0.5) * 2.4 : 10 + (rand(state) - 0.5) * 2;
  const spawnZ = preferPlayer && pRoom ? Math.min(config.H - 1.5, pRoom.doorZ + 2.5) : 4 + rand(state) * 22;
  const boss = {
    id: ++state.serial, templateId: template.id, name: template.name, isBig, scale: template.scale,
    x: spawnX, z: spawnZ, hp, maxHp: hp, dmg, speed: template.speed,
    goldDrop: Math.round(template.goldDrop * (1 + state.wave * 0.08)),
    trait: template.trait || 'boss', skillName: template.skillName || null,
    level: Math.max(1, Math.ceil(state.wave / 3)),
    targetRoomId: preferPlayer && pRoom ? pRoom.id : null,
    state: 'roam', attackCd: 0, hitFlash: 0, stunUntil: 0, freezeUntil: 0, netUntil: 0,
    skillCd: 220 + Math.floor(rand(state) * 100), telegraphUntil: 0, laserHit: false, piggyBucketsPaid: 0,
  };
  state.bosses.push(boss);
  pushEvent(state, isBig ? 'big_boss_spawn' : 'boss_spawn', boss.x, boss.z, { name: boss.name });
}

function triggerLuckyBuff(state) {
  const buffs = [
    { id: 'gold3x', label: '🎰 幸运事件：本波金币产出 ×3！' },
    { id: 'free_upgrade', label: '🎰 幸运事件：随机炮台免费升 2 级！' },
    { id: 'pet_frenzy', label: '🎰 幸运事件：宠物无限超级暴走！' },
    { id: 'free_turret', label: '🎰 幸运事件：空降免费 Lv.3 炮台！' },
  ];
  const pick = buffs[Math.floor(rand(state) * buffs.length)];
  state.luckyBuff = pick.id;
  const room = getPlayerRoom(state);
  if (room) {
    if (pick.id === 'free_upgrade') {
      const ts = room.cells.filter(c => c.building && c.building.type === 'turret' && c.building.level < 15);
      if (ts.length) ts[Math.floor(rand(state) * ts.length)].building.level = Math.min(15, ts[0].building.level + 2);
    } else if (pick.id === 'free_turret') {
      const empty = room.cells.filter(c => !c.blocked && !c.building && !(c.col === room.deskCol && c.row === room.deskRow));
      if (empty.length) empty[Math.floor(rand(state) * empty.length)].building = { type: 'turret', level: 3, fireCd: 0, aimAngle: 0 };
    }
  }
  pushEvent(state, 'lucky', 10, 15, { label: pick.label });
}

function spawnWave(state) {
  state.wave++;
  state.waveTicksLeft = state.waveDurationTicks;
  const lvCfg = getLevelConfig(state.level), waveScale = 1 + (state.wave - 1) * 0.14, map = MAPS[state.mapIndex] || MAPS[0];
  if (state.mode === 'gold') {
    if (state.goldModeId === 'lucky') triggerLuckyBuff(state);
    if (state.goldModeId === 'thief') { for (let i = 0; i < 3; i++) spawnOneBoss(state, BIG_BOSSES.gold_thief, false, waveScale * 0.85, i === 0); }
    else if (state.goldModeId === 'piggy') {
      if (state.wave === 1 || !state.bosses.some(b => b.templateId === 'golden_piggy')) spawnOneBoss(state, BIG_BOSSES.golden_piggy, true, waveScale, true);
      spawnOneBoss(state, BIG_BOSSES.gold_thief, false, waveScale * 0.7, true);
    } else { for (let i = 0; i < 2; i++) spawnOneBoss(state, SMALL_BOSSES[Math.floor(rand(state) * SMALL_BOSSES.length)], false, waveScale, i === 0); }
  } else {
    const count = lvCfg.minBossesPerWave + Math.floor(rand(state) * (lvCfg.maxBossesPerWave - lvCfg.minBossesPerWave + 1));
    for (let i = 0; i < count; i++) spawnOneBoss(state, SMALL_BOSSES[Math.floor(rand(state) * SMALL_BOSSES.length)], false, waveScale, i === 0);
    if (state.wave === state.totalWaves || (state.wave % lvCfg.bigBossEvery === 0)) spawnOneBoss(state, BIG_BOSSES[map.bossId] || BIG_BOSSES.plushie_butcher, true, waveScale, true);
  }
  pushEvent(state, 'wave', 10, 15, { wave: state.wave, total: state.totalWaves });
}

function finalizeMatch(state, isWin, reason = null) {
  if (state.result) return;
  state.result = isWin ? 'win' : 'loss'; state.phase = state.result; state.lossReason = reason;
  const shop = state.shop || {}, coinBonus = 1 + (shop.coin_magnet || 0) * 0.2;
  const map = MAPS[state.mapIndex] || MAPS[0], mapBonus = map.gimmickKey === 'cdBonus' ? 1.25 : 1;
  const ratio = isWin ? 1 : Math.min(0.95, Math.max(0.05, state.wavesCleared / Math.max(1, state.totalWaves)));
  const clearBonus = isWin ? Math.round(state.baseReward * 0.25) : 0;
  state.earnedMetaCoins = Math.round((state.baseReward * ratio + clearBonus + state.bonusGoldCollected) * coinBonus * mapBonus);
  state.score += state.earnedMetaCoins;
  pushEvent(state, isWin ? 'win' : 'loss', 10, 15, { reason, ratio, earned: state.earnedMetaCoins });
}

function runAiRoom(state, room) {
  if (!room.alive || room.isPlayer) return;
  room.aiThinkCd--; if (room.aiThinkCd > 0) return;
  room.aiThinkCd = 65;
  const doorNext = DOOR_LEVELS[room.doorLevel - 1];
  if (doorNext && doorNext.upGold > 0 && room.doorLevel < 4 && room.doorHp < room.doorMaxHp * 0.7 && room.gold >= doorNext.upGold) {
    room.gold -= doorNext.upGold; room.doorLevel++; room.doorMaxHp = DOOR_LEVELS[room.doorLevel - 1].hp; room.doorHp = room.doorMaxHp; return;
  }
  if (countBuildingType(room, 'turret') < 3 && room.gold >= BUILDINGS.turret.gold) {
    const empty = room.cells.find(c => !c.blocked && !c.building && !(c.col === room.deskCol && c.row === room.deskRow));
    if (empty) { room.gold -= BUILDINGS.turret.gold; empty.building = { type: 'turret', level: 1, fireCd: 0, aimAngle: 0 }; return; }
  }
  for (const c of room.cells) {
    if (c.building && c.building.type === 'turret' && c.building.level < 3) {
      const st = BUILDINGS.turret.stats[c.building.level - 1];
      if (room.gold >= st.upGold) { room.gold -= st.upGold; c.building.level++; return; }
    }
  }
}

export function applyAction(state, playerId, action, ctx) {
  if (playerId === null && action.type === 'membership') { const p = state.players[action.player]; if (p) p.connected = action.connected; return state; }
  if (playerId !== null) {
    if (!validateAction(state, playerId, action, ctx)) return state;
    const p = state.players[playerId];
    if (action.type === 'restart') return setup(ctx, [playerId], { mode: state.mode, goldModeId: state.goldModeId, level: state.level, charId: state.charId, customName: p.name, petId: state.petId, petLevel: state.petLevel, aiCount: state.aiCount, skills: state.skills, shop: state.shop, mapIndex: state.mapIndex });
    if (action.type === 'move') { p.dx = Math.max(-1, Math.min(1, action.dx)); p.dz = Math.max(-1, Math.min(1, action.dz)); if (Math.hypot(p.dx, p.dz) > 0.1) p.facing = Math.atan2(p.dx, p.dz); return state; }
    if (action.type === 'claim_room') { if (state.subPhase === 'countdown' && p.roomId === null) claimRoom(state, action.roomId, p.id, p.name, true); return state; }
    if (action.type === 'skip_countdown') { startCombatPhase(state); return state; }
    if (action.type === 'toggle_speed') { state.speedMult = state.speedMult === 1 ? 2 : 1; return state; }
    const room = getPlayerRoom(state); if (!room) return state;

    if (action.type === 'build') {
      const { col, row, buildingType } = action;
      if (col < 0 || col >= config.roomCols || row < 0 || row >= config.roomRows || (col === room.deskCol && row === room.deskRow)) return state;
      const cell = room.cells[row * config.roomCols + col]; if (!cell || cell.blocked || cell.building) return state;
      const def = BUILDINGS[buildingType], cost = getBuildCost(state, room, buildingType);
      if (!def || !cost || (def.maxCount && countBuildingType(room, buildingType) >= def.maxCount) || room.gold < cost.gold || room.power < cost.power) return state;
      room.gold -= cost.gold; room.power -= cost.power;
      if (def.instant && buildingType === 'crate') {
        const roll = rand(state);
        if (roll < 0.45) { room.gold += 95; pushEvent(state, 'crate', room.x + col + 0.5, room.z + row + 0.5, { msg: '🎁 开出 95 金币！' }); }
        else if (roll < 0.8) { room.power += 45; pushEvent(state, 'crate', room.x + col + 0.5, room.z + row + 0.5, { msg: '🎁 开出 45 电力！' }); }
        else { cell.building = { type: 'turret', level: 2, fireCd: 0, aimAngle: 0 }; pushEvent(state, 'crate', room.x + col + 0.5, room.z + row + 0.5, { msg: '🎁 开出 Lv.2 炮台！' }); }
      } else { cell.building = { type: buildingType, level: 1, fireCd: 0, aimAngle: 0 }; pushEvent(state, 'build', room.x + col + 0.5, room.z + row + 0.5, { type: buildingType }); }
      return state;
    }
    if (action.type === 'upgrade_cell') {
      const cell = room.cells[action.row * config.roomCols + action.col]; if (!cell || !cell.building) return state;
      const b = cell.building, def = BUILDINGS[b.type]; if (!def || !def.stats || b.level >= def.maxLevel) return state;
      const st = def.stats[b.level - 1]; let upGold = st.upGold || 0; const upPower = st.upPower || 0;
      if (state.charId === 'tinker' && b.type === 'turret') upGold = Math.round(upGold * 0.85);
      if (room.gold < upGold || room.power < upPower) return state;
      room.gold -= upGold; room.power -= upPower; b.level++;
      pushEvent(state, 'upgrade', room.x + action.col + 0.5, room.z + action.row + 0.5, { type: b.type, level: b.level }); return state;
    }
    if (action.type === 'demolish_cell') {
      const cell = room.cells[action.row * config.roomCols + action.col]; if (!cell || !cell.building) return state;
      const def = BUILDINGS[cell.building.type]; room.gold += Math.max(4, Math.round(((def && def.gold) || 20) * 0.5 * cell.building.level)); cell.building = null;
      pushEvent(state, 'demolish', room.x + action.col + 0.5, room.z + action.row + 0.5); return state;
    }
    if (action.type === 'upgrade_desk') {
      if (room.deskLevel >= DESK_LEVELS.length) return state;
      const cur = DESK_LEVELS[room.deskLevel - 1]; if (room.gold < cur.upGold || room.power < cur.upPower) return state;
      room.gold -= cur.upGold; room.power -= cur.upPower; room.deskLevel++;
      pushEvent(state, 'upgrade_desk', room.deskX, room.deskZ, { level: room.deskLevel }); return state;
    }
    if (action.type === 'upgrade_door') {
      if (room.doorLevel >= DOOR_LEVELS.length) return state;
      const cur = DOOR_LEVELS[room.doorLevel - 1]; if (room.gold < cur.upGold || room.power < cur.upPower) return state;
      room.gold -= cur.upGold; room.power -= cur.upPower; room.doorLevel++;
      const doorMult = 1 + (state.shop.door_alloy || 0) * 0.15 + (state.charId === 'knight' ? 0.35 : 0);
      room.doorMaxHp = Math.round(DOOR_LEVELS[room.doorLevel - 1].hp * doorMult); room.doorHp = room.doorMaxHp;
      pushEvent(state, 'upgrade_door', room.doorX, room.doorZ, { level: room.doorLevel }); return state;
    }
    if (action.type === 'repair') {
      if (state.tick < p.repairCd) return state;
      room.doorHp = Math.min(room.doorMaxHp, room.doorHp + Math.round(room.doorMaxHp * (state.charId === 'tinker' ? 0.45 : 0.32)));
      p.repairCd = state.tick + config.repairCooldownSec * meta.tickRate;
      pushEvent(state, 'repair', room.doorX, room.doorZ, { txt: '🔧 门已修复!' }); return state;
    }
    if (action.type === 'feed_pet') {
      if (room.gold < config.petFoodGoldCost) return state;
      room.gold -= config.petFoodGoldCost; p.petSuperUntil = state.tick + config.petFoodDurationSec * meta.tickRate;
      if (state.petId === 'dog') { room.doorHp = Math.min(room.doorMaxHp, room.doorHp + Math.round(room.doorMaxHp * 0.25)); for (const b of state.bosses) if (Math.hypot(b.x - room.doorX, b.z - room.doorZ) < 7) b.stunUntil = Math.max(b.stunUntil, state.tick + 90); }
      else if (state.petId === 'cat') room.gold += 35 + state.petLevel * 12;
      else if (state.petId === 'dormouse') room.power += 45 + state.petLevel * 10;
      pushEvent(state, 'feed_pet', p.petX, p.petZ, { txt: '🦴 宠物暴走!' }); return state;
    }
    if (action.type === 'use_skill') {
      const slot = action.slot; if (state.tick < p.skillCds[slot]) return state;
      const skId = state.skills[slot], sk = SKILLS.find(s => s.id === skId); if (!sk) return state;
      const map = MAPS[state.mapIndex] || MAPS[0]; let cdMult = 1;
      if (state.charId === 'qingtian') cdMult -= 0.2; if (map.gimmickKey === 'cdBonus') cdMult -= 0.15;
      p.skillCds[slot] = state.tick + Math.round(sk.cooldown * cdMult * meta.tickRate);
      if (skId === 'overclock') p.overclockUntil = state.tick + sk.duration * meta.tickRate;
      else if (skId === 'flare') { state.flareUntil = state.tick + sk.duration * meta.tickRate; state.screenShake = 6; }
      else if (skId === 'freeze') for (const b of state.bosses) b.freezeUntil = Math.max(b.freezeUntil, state.tick + sk.duration * meta.tickRate);
      else if (skId === 'shield') room.shieldUntil = Math.max(room.shieldUntil, state.tick + sk.duration * meta.tickRate);
      else if (skId === 'goldrush') room.gold += 85 + state.wave * 26;
      else if (skId === 'stun') { state.screenShake = 8; for (const b of state.bosses) { b.stunUntil = Math.max(b.stunUntil, state.tick + sk.duration * meta.tickRate); b.telegraphUntil = 0; b.hp -= 65 + state.wave * 22; b.hitFlash = 5; } }
      else if (skId === 'repairburst') room.doorHp = Math.min(room.doorMaxHp, room.doorHp + Math.round(room.doorMaxHp * 0.55));
      pushEvent(state, 'skill', p.x, p.z, { skillId: skId, txt: `${sk.icon} ${sk.name}!` }); return state;
    }
    if (action.type === 'coop_gift') { const amt = Math.min(room.gold, Math.round(action.amount)); if (amt > 0) { room.gold -= amt; pushEvent(state, 'coop_gift', p.x, p.z, { amount: amt }); } return state; }
    return state;
  }

  if (action.type !== 'tick' || state.result) return state;
  state.tick = ctx.tick; const p = state.players[state.selfId];
  if (state.screenShake > 0) state.screenShake--;
  for (const r of state.rooms) if (r.doorShake > 0) r.doorShake--;
  for (const b of state.bosses) if (b.hitFlash > 0) b.hitFlash--;

  if (state.subPhase === 'countdown') {
    if (p.roomId === null) {
      const spd = 0.25, nx = Math.max(1.2, Math.min(config.W - 1.2, p.x + p.dx * spd)), nz = Math.max(1.2, Math.min(config.H - 1.2, p.z + p.dz * spd));
      if (!isBlockedByWall(state.rooms, nx, p.z)) p.x = nx;
      if (!isBlockedByWall(state.rooms, p.x, nz)) p.z = nz;
      p.petX += (p.x + 0.75 - p.petX) * 0.14; p.petZ += (p.z + 0.55 - p.petZ) * 0.14;
      p.insideRoomId = null;
      for (const r of state.rooms) {
        if (r.ownerId === null && p.x > r.x + 0.2 && p.x < r.x + r.w - 0.2 && p.z > r.z + 0.2 && p.z < r.z + r.h - 0.2) {
          p.insideRoomId = r.id;
          if (Math.hypot(p.x - r.deskX, p.z - r.deskZ) < 1.8) claimRoom(state, r.id, p.id, p.name, true);
          break;
        }
      }
    }
    state.countdownTicks--;
    if (state.countdownTicks <= 0) startCombatPhase(state);
    return state;
  }

  const map = MAPS[state.mapIndex] || MAPS[0];
  if (state.tick % meta.tickRate === 0) {
    for (const r of state.rooms) {
      if (!r.alive || r.ownerId === null) continue;
      const buffs = getRoomBuffs(state, r);
      let deskGold = DESK_LEVELS[Math.min(DESK_LEVELS.length - 1, r.deskLevel - 1)].goldPerSec;
      if (map.gimmickKey === 'goldBonus') deskGold *= 1.1;
      if (r.isPlayer && state.charId === 'wanzi') deskGold *= 1.15;
      if (r.isPlayer && state.charId === 'baker') deskGold *= 1.25;
      if (r.isPlayer && state.luckyBuff === 'gold3x') deskGold *= 3;
      const totalGold = Math.round(deskGold + buffs.goldPerSec), totalPow = Math.round(buffs.powerPerSec);
      r.gold += totalGold; r.power += totalPow;
      if (buffs.healPct > 0 && r.doorHp < r.doorMaxHp) r.doorHp = Math.min(r.doorMaxHp, r.doorHp + Math.max(1, Math.round(r.doorMaxHp * buffs.healPct)));
      if (r.isPlayer) { state.score += 1; pushEvent(state, 'income', r.deskX, r.deskZ, { gold: totalGold, power: totalPow }); }
    }
  }

  const pRoom = getPlayerRoom(state);
  if (pRoom && pRoom.alive) {
    if (state.charId === 'wanzi') {
      p.dragonCd--;
      if (p.dragonCd <= 0 && state.bosses.length > 0) {
        p.dragonCd = 135;
        const target = state.bosses.slice().sort((a, b) => Math.hypot(a.x - pRoom.doorX, a.z - pRoom.doorZ) - Math.hypot(b.x - pRoom.doorX, b.z - pRoom.doorZ))[0];
        if (target && Math.hypot(target.x - pRoom.doorX, target.z - pRoom.doorZ) < 9.5) {
          state.projectiles.push({ id: ++state.serial, x: p.x, z: p.z, targetId: target.id, dmg: 55 + state.wave * 20, color: 0xff80ab, speed: 0.48, fromPlayer: true });
          pushEvent(state, 'dragon_fire', p.x, p.z, { txt: '🔥粉龙火球!' });
        }
      }
    }
    p.petActionCd--;
    if (p.petActionCd <= 0) {
      const superOn = state.tick < p.petSuperUntil; p.petActionCd = superOn ? 45 : 100;
      if (state.petId === 'dog') { const near = state.bosses.find(b => Math.hypot(b.x - pRoom.doorX, b.z - pRoom.doorZ) < 6); if (near) { near.stunUntil = Math.max(near.stunUntil, state.tick + (superOn ? 65 : 35)); near.hp -= 24 + state.petLevel * 12; near.hitFlash = 4; pushEvent(state, 'pet_bark', p.petX, p.petZ, { txt: '🐶汪汪眩晕!' }); } }
      else if (state.petId === 'cat') { const gain = (12 + state.petLevel * 6) * (superOn ? 2 : 1); pRoom.gold += gain; const near = state.bosses[0]; if (near) { near.hp -= (22 + state.petLevel * 10) * (superOn ? 1.8 : 1); near.hitFlash = 4; } pushEvent(state, 'pet_cat', p.petX, p.petZ, { txt: `🐱+${gain}🪙` }); }
      else if (state.petId === 'dormouse') { const gain = (5 + state.petLevel * 2) * (superOn ? 2 : 1); pRoom.power += gain; pushEvent(state, 'pet_mouse', p.petX, p.petZ, { txt: `🐹+${gain}⚡` }); }
    }
  }

  // 每级炮台发射对应升级颜色的炫酷能量弹！
  const projColors = [0xff80ab, 0x4fc3f7, 0x80deea, 0xffab40, 0xffd54f, 0xff7043, 0xb388ff, 0x7c4dff, 0xffea00, 0x00e676, 0x1de9b6, 0x00e5ff, 0xff4081, 0xffffff, 0xffe57f];
  for (const r of state.rooms) {
    if (!r.alive || r.ownerId === null) continue;
    runAiRoom(state, r);
    const buffs = getRoomBuffs(state, r);
    for (const c of r.cells) {
      const b = c.building; if (!b || b.type !== 'turret') continue;
      if (b.fireCd > 0) b.fireCd--;
      const st = BUILDINGS.turret.stats[Math.min(14, b.level - 1)], tx = r.x + c.col + 0.5, tz = r.z + c.row + 0.5, range = st.range * buffs.rangeMult;
      let target = null, bestD = Infinity;
      for (const boss of state.bosses) { if (boss.hp <= 0) continue; const d = Math.hypot(boss.x - tx, boss.z - tz); if (d <= range && d < bestD) { bestD = d; target = boss; } }
      if (target) {
        b.aimAngle = Math.atan2(target.x - tx, target.z - tz);
        if (b.fireCd <= 0) {
          b.fireCd = Math.max(4, Math.round(meta.tickRate / (st.rate * buffs.rateMult)));
          state.projectiles.push({ id: ++state.serial, x: tx, z: tz, targetId: target.id, dmg: Math.round(st.dmg * buffs.dmgMult), color: projColors[Math.min(14, b.level - 1)], speed: 0.58, fromPlayer: r.isPlayer });
        }
      }
    }
  }

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i], target = state.bosses.find(b => b.id === pr.targetId);
    if (!target || target.hp <= 0) { state.projectiles.splice(i, 1); continue; }
    const dx = target.x - pr.x, dz = target.z - pr.z, dist = Math.hypot(dx, dz);
    if (dist <= pr.speed + 0.35) {
      target.hp -= pr.dmg; target.hitFlash = 4;
      if (pr.fromPlayer) pushEvent(state, 'dmg', target.x, target.z, { dmg: pr.dmg });
      if (target.templateId === 'golden_piggy' && pr.fromPlayer) {
        state.piggyDamageDealt += pr.dmg;
        const pctLost = Math.floor(((target.maxHp - Math.max(0, target.hp)) / target.maxHp) * 100);
        if (pctLost > target.piggyBucketsPaid) { const buckets = pctLost - target.piggyBucketsPaid; target.piggyBucketsPaid = pctLost; state.bonusGoldCollected += buckets * 14; if (pRoom) pRoom.gold += buckets * 16; pushEvent(state, 'piggy_drop', target.x, target.z, { txt: `🐷+${buckets * 16}🪙` }); }
      }
      if (pRoom && target.hp > 0 && !target.laserHit && target.hp < target.maxHp * 0.35 && getRoomBuffs(state, pRoom).hasLaser) { target.laserHit = true; target.hp -= Math.round(target.maxHp * 0.2); pushEvent(state, 'laser', target.x, target.z, { txt: '🔦终结激光!' }); }
      state.projectiles.splice(i, 1);
    } else { pr.x += (dx / dist) * pr.speed; pr.z += (dz / dist) * pr.speed; }
  }

  const aliveRooms = state.rooms.filter(r => r.alive && r.ownerId !== null);
  const flareSlow = state.tick < state.flareUntil ? 0.75 : 1.0;
  for (let i = state.bosses.length - 1; i >= 0; i--) {
    const b = state.bosses[i];
    if (b.hp <= 0) {
      state.kills++; state.score += b.isBig ? 140 : 40; if (pRoom) pRoom.gold += b.goldDrop;
      if (b.templateId === 'gold_thief' || b.templateId === 'golden_piggy') state.bonusGoldCollected += Math.round(b.goldDrop * 0.6);
      pushEvent(state, 'boss_kill', b.x, b.z, { gold: b.goldDrop, txt: `💥+${b.goldDrop}🪙` }); state.bosses.splice(i, 1); continue;
    }
    if (state.tick < b.freezeUntil || state.tick < b.stunUntil || state.tick < b.netUntil) continue;
    if (b.state !== 'retreat' && b.state !== 'heal' && b.hp < b.maxHp * 0.26 && (b.isBig || b.trait === 'flee')) {
      if (pRoom && getRoomBuffs(state, pRoom).hasNet && Math.hypot(b.x - pRoom.doorX, b.z - pRoom.doorZ) < 6.5) { b.netUntil = state.tick + 90; pushEvent(state, 'net', b.x, b.z, { txt: '🕸️网住了!' }); continue; }
      b.state = 'retreat';
    }
    if (b.state === 'retreat' || b.state === 'heal') {
      const pad = state.healPads[0], dx = pad.x - b.x, dz = pad.z - b.z, d = Math.hypot(dx, dz);
      if (d > 0.4) { b.x += (dx / d) * b.speed * 1.25 * flareSlow; b.z += (dz / d) * b.speed * 1.25 * flareSlow; }
      else { b.state = 'heal'; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * (state.charId === 'witch' ? 0.004 : 0.008)); if (b.hp >= b.maxHp * 0.85) b.state = 'roam'; }
      continue;
    }
    let targetRoom = state.rooms[b.targetRoomId];
    if (!targetRoom || !targetRoom.alive || targetRoom.ownerId === null) {
      if (aliveRooms.length === 0) break;
      targetRoom = aliveRooms[Math.floor(rand(state) * aliveRooms.length)]; b.targetRoomId = targetRoom.id;
    }
    const gx = targetRoom.doorX, gz = targetRoom.doorZ + 0.72, dx = gx - b.x, dz = gz - b.z, dist = Math.hypot(dx, dz);
    if (dist > 0.55) { b.state = 'roam'; b.x += (dx / dist) * b.speed * flareSlow; b.z += (dz / dist) * b.speed * flareSlow; }
    else {
      b.state = 'attack';
      const buffs = getRoomBuffs(state, targetRoom);
      if (buffs.hasThorns && state.tick % meta.tickRate === 0) b.hp -= Math.max(1, Math.round(b.maxHp * 0.015));
      if (b.isBig) {
        b.skillCd--;
        if (b.skillCd <= 0) {
          b.skillCd = 260;
          if (buffs.hasStunner && rand(state) < 0.35) { b.stunUntil = state.tick + 90; pushEvent(state, 'stunned', b.x, b.z, { txt: '📡震晕!' }); continue; }
          b.telegraphUntil = state.tick + 45; pushEvent(state, 'boss_telegraph', b.x, b.z, { name: b.skillName });
        }
      }
      if (b.attackCd > 0) { b.attackCd--; continue; }
      const isBurst = b.telegraphUntil > 0 && state.tick >= b.telegraphUntil; if (isBurst) b.telegraphUntil = 0;
      b.attackCd = Math.round(32 * (buffs.hasAC ? 1.25 : 1.0));
      const hitDmg = isBurst ? Math.round(b.dmg * 2.2) : b.dmg;
      if (state.tick >= targetRoom.shieldUntil) {
        targetRoom.doorHp -= hitDmg; targetRoom.doorShake = 6;
        if (targetRoom.isPlayer && (b.isBig || isBurst)) state.screenShake = 5;
        if (b.trait === 'drain' && targetRoom.power > 0) targetRoom.power = Math.max(0, targetRoom.power - 4);
        pushEvent(state, 'door_hit', targetRoom.doorX, targetRoom.doorZ, { dmg: hitDmg, roomId: targetRoom.id });
        const autoThresh = targetRoom.isPlayer && state.charId === 'knight' ? 0.35 : 0.3;
        if ((buffs.hasShieldGen || (targetRoom.isPlayer && state.charId === 'knight')) && targetRoom.doorHp > 0 && targetRoom.doorHp < targetRoom.doorMaxHp * autoThresh && state.tick >= targetRoom.techShieldCd) {
          targetRoom.shieldUntil = state.tick + 90; targetRoom.techShieldCd = state.tick + 750;
          pushEvent(state, 'auto_shield', targetRoom.doorX, targetRoom.doorZ, { txt: '🛡️触发护盾!' });
        }
      }
      if (targetRoom.doorHp <= 0) {
        targetRoom.doorHp = 0; targetRoom.alive = false; b.targetRoomId = null;
        if (targetRoom.isPlayer) { finalizeMatch(state, false, '防盗门被攻破了！'); return state; }
      }
    }
  }

  if (state.bosses.length >= config.bossCap) { finalizeMatch(state, false, `场上 Boss 累积达到 ${config.bossCap} 只上限！`); return state; }

  state.waveTicksLeft--;
  if (state.waveTicksLeft <= 0) {
    state.wavesCleared = Math.max(state.wavesCleared, state.wave);
    if (state.wave < state.totalWaves) spawnWave(state);
    else if (state.bosses.length === 0 || state.mode === 'gold') { state.wavesCleared = state.totalWaves; finalizeMatch(state, true); }
  } else if (state.wave >= state.totalWaves && state.bosses.length === 0) {
    state.wavesCleared = state.totalWaves; finalizeMatch(state, true);
  }
  return state;
}

export function isGameOver(state) { return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] }; }
export function viewFor(state) { return { ...state, rules: config, tickRate: meta.tickRate }; }

export function pilot(state) {
  const p = state.players[state.selfId];
  if (state.subPhase === 'countdown') return p.roomId === null ? { type: 'claim_room', roomId: 1 } : { type: 'skip_countdown' };
  const room = getPlayerRoom(state); if (!room) return { type: 'move', dx: 0, dz: 0 };
  if (room.doorHp < room.doorMaxHp * 0.5 && state.tick >= p.repairCd) return { type: 'repair' };
  const doorNext = DOOR_LEVELS[room.doorLevel - 1];
  if (doorNext && doorNext.upGold > 0 && room.doorLevel < 6 && room.gold >= doorNext.upGold && room.power >= doorNext.upPower) return { type: 'upgrade_door' };
  const deskNext = DESK_LEVELS[room.deskLevel - 1];
  if (deskNext && deskNext.upGold > 0 && room.deskLevel < 6 && room.gold >= deskNext.upGold && room.power >= deskNext.upPower) return { type: 'upgrade_desk' };
  if (countBuildingType(room, 'turret') < 8 && room.gold >= 8) {
    const empty = room.cells.find(c => !c.blocked && !c.building && !(c.col === room.deskCol && c.row === room.deskRow));
    if (empty) return { type: 'build', col: empty.col, row: empty.row, buildingType: 'turret' };
  }
  for (const c of room.cells) {
    if (c.building && c.building.type === 'turret' && c.building.level < 8) {
      const st = BUILDINGS.turret.stats[c.building.level - 1];
      if (room.gold >= st.upGold && room.power >= st.upPower) return { type: 'upgrade_cell', col: c.col, row: c.row };
    }
  }
  if (state.bosses.length >= 2 && state.tick >= p.skillCds[0]) return { type: 'use_skill', slot: 0 };
  return { type: 'move', dx: 0, dz: 0 };
}

export function referenceRoute() {
  const ctx = { tick: 0, now: 0 };
  let s = setup(ctx, ['player-1'], { level: 1, mode: 'level', aiCount: 2, shop: { start_gold: 2, turret_chip: 2 } });
  const route = [];
  for (let tick = 1; tick <= 6000 && !s.result; tick++) {
    ctx.tick = tick; const a = pilot(s);
    if (a.type !== 'move') route.push({ fromTick: tick, toTick: tick, action: a });
    s = applyAction(s, s.selfId, a, ctx); s = applyAction(s, null, { type: 'tick' }, ctx);
  }
  return route.slice(0, 800);
}

export function summarize(state) {
  const room = getPlayerRoom(state);
  return { phase: state.result ?? state.phase, subPhase: state.subPhase, wave: state.wave, wavesCleared: state.wavesCleared, bosses: state.bosses.length, score: state.score, kills: state.kills, gold: room ? room.gold : 0, doorHp: room ? room.doorHp : 0, tick: state.tick };
}
