// 《萌屋守卫战 3D精制版 v3》主控：全屏精美封面 + 角色选卡与自定义昵称 + 6帧灵动动画 + 清晰建造缺资源提示 + 7选2技能（含照明弹）+ 双人联机
import {
  MAPS, getLevelConfig, GOLD_MODES, CHARACTERS, PETS, SKILLS,
  BUILD_TABS, BUILDINGS, DESK_LEVELS, DOOR_LEVELS, SHOP_ITEMS,
} from './data.js';
import { setup, applyAction, config, meta } from './logic.js';
import { GameRenderer3D } from './renderer3d.js';
import { CuteAudio } from './audio.js';
import { CoopManager } from './coop.js';

const SAVE_KEY = 'mengwu_td_3d_v3';

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('mengwu_td_3d_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.ownedSkills) parsed.ownedSkills = ['overclock', 'flare', 'freeze'];
      if (!parsed.ownedSkills.includes('flare')) parsed.ownedSkills.push('flare');
      if (!parsed.skills || parsed.skills.length < 2) parsed.skills = ['overclock', 'flare'];
      if (typeof parsed.nickname !== 'string') parsed.nickname = '';
      return parsed;
    }
  } catch {}
  return {
    coins: 600, unlockedLevel: 18, selectedLevel: 1, mode: 'level', goldModeId: 'thief',
    aiCount: 2, charId: 'wanzi', nickname: '丸子', ownedChars: ['wanzi', 'qingtian'],
    petId: 'dog', ownedPets: ['dog'], petLevels: { dog: 1, cat: 1, dormouse: 1 },
    skills: ['overclock', 'flare'], ownedSkills: ['overclock', 'flare'], shop: {},
  };
}
function persistSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} }

let save = loadSave();
const canvas = document.getElementById('game');
const renderer = new GameRenderer3D(canvas);
const audio = new CuteAudio();

let state = null, inMatch = false, selectedBuildTab = 'basic', selectedShopTab = 'chars';
let lastEventId = 0, accMs = 0, lastTs = 0, toastTimer = null;
const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast-banner');
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function spawnFloat(wx, wy, wz, text, cls = '') {
  const pt = renderer.projectToScreen(wx, wy, wz);
  if (!pt.visible) return;
  const el = document.createElement('div');
  el.className = 'float-pop ' + cls;
  el.textContent = text;
  el.style.left = `${pt.x}px`; el.style.top = `${pt.y}px`;
  $('float-layer').appendChild(el);
  setTimeout(() => el.remove(), 960);
}

function buildingThumbFile(id) {
  if (id === 'turret') return 'b_turret_purple.png';
  if (id === 'potato') return 'b_potato_t1.png';
  if (id === 'generator') return 'b_generator.png';
  if (id === 'repair') return 'b_repair.png';
  if (id === 'ac') return 'b_ac.png';
  if (id === 'mine1' || id === 'mine2' || id === 'mine3') return 'b_mine.png';
  return 'b_shield.png';
}

function renderSkillIconHtml(sk) {
  if (sk.id === 'flare') return `<img src="./assets/sprites/prop_flare.png" alt="照明弹">`;
  return sk.icon;
}

const coop = new CoopManager(
  (msg) => {
    if (msg.type === 'gift' && state) {
      const pRoom = state.rooms[state.players[state.selfId]?.roomId];
      if (pRoom) { pRoom.gold += msg.amount || 50; showToast(`💝 收到好友赠送的 ${msg.amount || 50} 金币！`); audio.sfx('coin'); }
    } else if (msg.type === 'start_sync' && !inMatch) {
      save.mode = msg.mode || 'level'; save.selectedLevel = msg.level || 1; startMatch();
    }
  },
  (text) => { $('coop-status').textContent = text; }
);

function dispatch(action) {
  if (!state) return;
  state = applyAction(state, state.selfId, action, { tick: state.tick });
  if (action.type === 'coop_gift' && coop.connected) {
    coop.send({ type: 'gift', amount: action.amount });
    showToast(`💝 已赠送 ${action.amount} 金币给好友！`);
  }
}

function renderLobby() {
  $('wallet-coins').textContent = save.coins;
  $('shop-coins').textContent = save.coins;
  $('ai-count-val').textContent = save.aiCount;
  $('cover-save-info').textContent = `🪙 ${save.coins} 金币 · 第 ${save.selectedLevel} 关已就绪`;

  const ch = CHARACTERS.find(c => c.id === save.charId) || CHARACTERS[0];
  const pt = PETS.find(p => p.id === save.petId) || PETS[0];
  const sk0 = SKILLS.find(s => s.id === save.skills[0]) || SKILLS[0];
  const sk1 = SKILLS.find(s => s.id === save.skills[1]) || SKILLS[1];

  $('cur-char-img').src = `./assets/sprites/${ch.sprite}`;
  $('cur-char-title').textContent = ch.title;
  const nickInput = $('input-nickname');
  if (document.activeElement !== nickInput) nickInput.value = save.nickname || ch.name.split(' ')[0];
  $('cur-pet-img').src = `./assets/sprites/${pt.sprite}`;
  $('cur-pet').textContent = `${pt.name} Lv.${save.petLevels[pt.id] || 1}`;
  $('cur-skills').textContent = `${sk0.icon}${sk0.name} + ${sk1.icon}${sk1.name}`;

  // 快捷角色头像条（点击直接切换，未解锁跳转商店）
  const qRow = $('char-quick-row'); qRow.innerHTML = '';
  for (const c of CHARACTERS) {
    const owned = save.ownedChars.includes(c.id), eq = save.charId === c.id;
    const chip = document.createElement('button');
    chip.className = 'char-chip' + (eq ? ' active' : '') + (!owned ? ' locked' : '');
    const shortName = c.name.split(' ')[0];
    chip.innerHTML = `<img src="./assets/sprites/${c.sprite}" alt="${shortName}"><span>${owned ? shortName : `🔒${c.cost}`}</span>`;
    chip.onclick = () => {
      if (owned) {
        save.charId = c.id;
        if (!save.nickname || CHARACTERS.some(x => x.name.split(' ')[0] === save.nickname)) save.nickname = shortName;
        persistSave(); renderLobby(); audio.sfx('coin');
      } else {
        selectedShopTab = 'chars'; renderShop(); $('shop-modal').classList.remove('hidden');
      }
    };
    qRow.appendChild(chip);
  }

  const lv = getLevelConfig(save.selectedLevel);
  $('lv-title').textContent = `第 ${lv.level} 关 · ${lv.map.name}`;
  $('lv-sub').textContent = `${lv.waves}波(每波30秒) · 基础奖励 🪙${lv.baseReward}`;
  $('lv-gimmick').textContent = `✨ 地图加成：${lv.map.gimmick} · ${lv.map.subtitle}`;

  const gList = $('gold-mode-list'); gList.innerHTML = '';
  for (const gm of GOLD_MODES) {
    const btn = document.createElement('button');
    btn.className = 'gold-card' + (save.goldModeId === gm.id ? ' active' : '');
    btn.innerHTML = `<b>${gm.icon} ${gm.name}</b><p>${gm.desc}</p>`;
    btn.onclick = () => { save.goldModeId = gm.id; persistSave(); renderLobby(); };
    gList.appendChild(btn);
  }

  const curTab = save.uiTab || save.mode;
  document.querySelectorAll('.mode-tab').forEach(b => b.classList.toggle('active', b.dataset.mode === curTab));
  $('pane-level').classList.toggle('hidden', curTab !== 'level');
  $('pane-gold').classList.toggle('hidden', curTab !== 'gold');
  $('pane-coop').classList.toggle('hidden', curTab !== 'coop');
}

function renderShop() {
  $('shop-coins').textContent = save.coins; $('wallet-coins').textContent = save.coins;
  const list = $('shop-list'); list.innerHTML = '';
  if (selectedShopTab === 'chars') {
    for (const c of CHARACTERS) {
      const owned = save.ownedChars.includes(c.id), eq = save.charId === c.id;
      const canBuy = owned || save.coins >= c.cost;
      const row = document.createElement('div'); row.className = 'item-row';
      row.innerHTML = `<img class="item-thumb" src="./assets/sprites/${c.sprite}" alt="${c.name}"><div class="item-info"><b>${c.name} · ${c.title}</b><p>${c.passiveName}：${c.passiveDesc}</p></div>`;
      const btn = document.createElement('button');
      btn.className = 'item-btn' + (eq ? ' equipped' : (!canBuy ? ' cant-afford' : ''));
      btn.textContent = eq ? '已出战' : (owned ? '选择' : `🪙${c.cost}`);
      btn.onclick = () => {
        if (!owned && save.coins < c.cost) { showToast(`还差 🪙${c.cost - save.coins} 金币！去【赚钱模式】刷金币超快哦～`); return; }
        if (!owned) { save.coins -= c.cost; save.ownedChars.push(c.id); audio.sfx('upgrade'); }
        save.charId = c.id; persistSave(); renderShop(); renderLobby();
      };
      row.appendChild(btn); list.appendChild(row);
    }
  } else if (selectedShopTab === 'pets') {
    for (const pt of PETS) {
      const owned = save.ownedPets.includes(pt.id), eq = save.petId === pt.id, lv = save.petLevels[pt.id] || 1, foodCost = 120 + lv * 80;
      const row = document.createElement('div'); row.className = 'item-row';
      row.innerHTML = `<img class="item-thumb" src="./assets/sprites/${pt.sprite}" alt="${pt.name}"><div class="item-info"><b>${pt.icon} ${pt.name} (Lv.${lv} · ${pt.role})</b><p>${pt.desc}</p></div>`;
      const wrap = document.createElement('div'); wrap.style.display = 'flex'; wrap.style.flexDirection = 'column'; wrap.style.gap = '4px';
      const btn = document.createElement('button');
      btn.className = 'item-btn' + (eq ? ' equipped' : (!owned && save.coins < pt.cost ? ' cant-afford' : ''));
      btn.textContent = eq ? '已携带' : (owned ? '携带' : `🪙${pt.cost}`);
      btn.onclick = () => {
        if (!owned && save.coins < pt.cost) { showToast(`还差 🪙${pt.cost - save.coins} 金币才能领养 ${pt.name}！`); return; }
        if (!owned) { save.coins -= pt.cost; save.ownedPets.push(pt.id); audio.sfx('pet'); }
        save.petId = pt.id; persistSave(); renderShop(); renderLobby();
      };
      wrap.appendChild(btn);
      if (owned) {
        const fb = document.createElement('button');
        fb.className = 'item-btn' + (save.coins < foodCost ? ' cant-afford' : '');
        fb.textContent = `🦴喂粮 🪙${foodCost}`;
        fb.onclick = () => {
          if (save.coins < foodCost) { showToast(`还差 🪙${foodCost - save.coins} 金币买宠物粮！`); return; }
          save.coins -= foodCost; save.petLevels[pt.id] = lv + 1; audio.sfx('pet'); persistSave(); renderShop(); renderLobby();
        };
        wrap.appendChild(fb);
      }
      row.appendChild(wrap); list.appendChild(row);
    }
  } else if (selectedShopTab === 'skills') {
    for (const sk of SKILLS) {
      const owned = save.ownedSkills.includes(sk.id), idx = save.skills.indexOf(sk.id);
      const row = document.createElement('div'); row.className = 'item-row';
      const thumb = sk.id === 'flare' ? `<img class="item-thumb" src="./assets/sprites/prop_flare.png" alt="照明弹">` : '';
      row.innerHTML = `${thumb}<div class="item-info"><b>${sk.icon} ${sk.name} (冷却${sk.cooldown}s)</b><p>${sk.desc}</p></div>`;
      const btn = document.createElement('button');
      btn.className = 'item-btn' + (idx >= 0 ? ' equipped' : (!owned && save.coins < sk.cost ? ' cant-afford' : ''));
      btn.textContent = idx >= 0 ? `槽位${idx + 1}` : (owned ? '装备' : `🪙${sk.cost}`);
      btn.onclick = () => {
        if (!owned && save.coins < sk.cost) { showToast(`还差 🪙${sk.cost - save.coins} 金币解锁 ${sk.name}！`); return; }
        if (!owned) { save.coins -= sk.cost; save.ownedSkills.push(sk.id); audio.sfx('upgrade'); }
        if (idx < 0) save.skills = [save.skills[1], sk.id];
        persistSave(); renderShop(); renderLobby();
      };
      row.appendChild(btn); list.appendChild(row);
    }
  } else {
    for (const it of SHOP_ITEMS) {
      const lv = save.shop[it.id] || 0, cost = it.cost + lv * 150, max = lv >= it.maxLv;
      const row = document.createElement('div'); row.className = 'item-row';
      row.innerHTML = `<div class="item-info"><b>${it.icon} ${it.name} (Lv.${lv}/${it.maxLv})</b><p>${it.desc}</p></div>`;
      const btn = document.createElement('button');
      btn.className = 'item-btn' + (max ? ' equipped' : (save.coins < cost ? ' cant-afford' : ''));
      btn.textContent = max ? '已满级' : `购买 🪙${cost}`;
      btn.onclick = () => {
        if (max) return;
        if (save.coins < cost) { showToast(`还差 🪙${cost - save.coins} 金币升级 ${it.name}！`); return; }
        save.coins -= cost; save.shop[it.id] = lv + 1; audio.sfx('upgrade'); persistSave(); renderShop(); renderLobby();
      };
      row.appendChild(btn); list.appendChild(row);
    }
  }
}

function startMatch() {
  audio.unlock(); audio.startBgm();
  const mode = save.mode === 'gold' ? 'gold' : 'level';
  const ch = CHARACTERS.find(c => c.id === save.charId) || CHARACTERS[0];
  state = setup({ tick: 0 }, ['player-1'], {
    mode, goldModeId: save.goldModeId, level: save.selectedLevel,
    charId: save.charId, customName: save.nickname || ch.name.split(' ')[0],
    petId: save.petId, petLevel: save.petLevels[save.petId] || 1,
    skills: save.skills, shop: save.shop, aiCount: save.aiCount,
  });
  lastEventId = 0; inMatch = true; renderer.peekTarget = null;
  $('cover-screen').classList.add('hidden');
  $('lobby').classList.add('hidden');
  $('result-modal').classList.add('hidden');
  $('hud-root').classList.remove('hidden');
  for (let i = 0; i < 2; i++) {
    const sk = SKILLS.find(s => s.id === save.skills[i]) || SKILLS[i];
    const btn = $(`btn-skill-${i}`);
    btn.querySelector('.ico').innerHTML = renderSkillIconHtml(sk);
    btn.querySelector('.lbl').textContent = sk.name;
  }
  renderer.sync(state);
  if (coop.connected && coop.isHost) coop.send({ type: 'start_sync', mode, level: save.selectedLevel });
}

function explainShortfall(room, gCost, pCost) {
  const missG = Math.max(0, gCost - room.gold);
  const missP = Math.max(0, pCost - room.power);
  if (missP > 0 && missG > 0) return `还差 🪙${missG} 金币 和 ⚡${missP} 电力（先建发电机产电哦！）`;
  if (missP > 0) return `⚡ 电力不足！还差 ⚡${missP} 电力（请先在【基础】建电力发电机）`;
  if (missG > 0) return `🪙 金币不足！还差 🪙${missG} 金币（升级控制台或建招财土豆赚钱）`;
  return '';
}

function openBuildModal(col, row) {
  const room = state.rooms[state.players[state.selfId].roomId];
  $('build-res-hint').textContent = `🪙${room.gold} · ⚡${room.power}`;
  const tabsEl = $('build-tabs'); tabsEl.innerHTML = '';
  for (const t of BUILD_TABS) {
    const tb = document.createElement('button');
    tb.className = 'tab-btn' + (t.id === selectedBuildTab ? ' active' : '');
    tb.textContent = t.name;
    tb.onclick = () => { selectedBuildTab = t.id; openBuildModal(col, row); };
    tabsEl.appendChild(tb);
  }
  const listEl = $('build-list'); listEl.innerHTML = '';
  for (const def of Object.values(BUILDINGS)) {
    if (def.tab !== selectedBuildTab) continue;
    const count = room.cells.filter(c => c.building && c.building.type === def.id).length;
    const gCost = (state.charId === 'tinker' && def.id === 'turret') ? Math.round(def.gold * 0.85) : (def.gold || 0);
    const pCost = def.power || 0;
    const maxed = def.maxCount && count >= def.maxCount;
    const canAfford = !maxed && room.gold >= gCost && room.power >= pCost;
    const rowEl = document.createElement('div'); rowEl.className = 'item-row';
    const costStr = [gCost ? `🪙${gCost}` : '', pCost ? `⚡${pCost}` : ''].filter(Boolean).join(' ');
    rowEl.innerHTML = `<img class="item-thumb" src="./assets/sprites/${buildingThumbFile(def.id)}" alt="${def.name}"><div class="item-info"><b>${def.icon} ${def.name} (${count}/${def.maxCount})</b><p>${def.desc}</p></div>`;
    const btn = document.createElement('button');
    btn.className = 'item-btn' + (maxed ? ' equipped' : (!canAfford ? ' cant-afford' : ''));
    if (maxed) btn.textContent = '数量已满';
    else if (canAfford) btn.textContent = `建造 ${costStr}`;
    else btn.textContent = pCost > room.power ? `缺⚡${pCost - room.power}` : `缺🪙${gCost - room.gold}`;
    btn.onclick = () => {
      if (maxed) { showToast(`该设施已达房间上限 (${def.maxCount} 个)！`); return; }
      if (!canAfford) { showToast(explainShortfall(room, gCost, pCost)); return; }
      dispatch({ type: 'build', col, row, buildingType: def.id });
      audio.sfx('build');
      $('build-modal').classList.add('hidden');
    };
    rowEl.appendChild(btn); listEl.appendChild(rowEl);
  }
  $('build-modal').classList.remove('hidden');
}

function openUpgradeModal(kind, col, row) {
  const room = state.rooms[state.players[state.selfId].roomId]; if (!room) return;
  const upBtn = $('btn-do-upgrade'), delBtn = $('btn-do-demolish');
  delBtn.classList.add('hidden');
  upBtn.classList.remove('cant-afford');

  let max = false, upG = 0, upP = 0, action = null;
  if (kind === 'desk') {
    const cur = DESK_LEVELS[room.deskLevel - 1];
    max = room.deskLevel >= DESK_LEVELS.length;
    upG = cur.upGold; upP = cur.upPower || 0; action = { type: 'upgrade_desk' };
    $('up-title').textContent = `🖥️ 控制中心 Lv.${room.deskLevel} / 15`;
    $('up-desc').textContent = max
      ? `已达满级 Lv.15！每秒产出 🪙${cur.goldPerSec} 金币。`
      : `当前：每秒产 🪙${cur.goldPerSec} 金币\n升级至 Lv.${room.deskLevel + 1}：每秒产 🪙${DESK_LEVELS[room.deskLevel].goldPerSec} 金币`;
  } else if (kind === 'door') {
    const cur = DOOR_LEVELS[room.doorLevel - 1];
    max = room.doorLevel >= DOOR_LEVELS.length;
    upG = cur.upGold; upP = cur.upPower || 0; action = { type: 'upgrade_door' };
    const tierHint = room.doorLevel === 5 ? '\n✨ 下级进化：黄金保险库大门！' : room.doorLevel === 10 ? '\n✨ 下级进化：星光水晶防盗门！' : '';
    $('up-title').textContent = `🚪 防盗门 Lv.${room.doorLevel} / 15`;
    $('up-desc').textContent = `当前血量：${room.doorHp} / ${room.doorMaxHp}` + (max ? '（已满级）' : `\n升级后大幅提升血量并立刻回满！${tierHint}`);
  } else {
    const cell = room.cells[row * config.roomCols + col]; if (!cell || !cell.building) return;
    const b = cell.building, def = BUILDINGS[b.type];
    max = !def.stats || b.level >= def.maxLevel;
    const st = def.stats ? def.stats[b.level - 1] : null;
    const nextSt = (!max && def.stats) ? def.stats[b.level] : null;
    upG = st ? ((state.charId === 'tinker' && b.type === 'turret') ? Math.round(st.upGold * 0.85) : st.upGold) : 0;
    upP = st ? (st.upPower || 0) : 0;
    action = { type: 'upgrade_cell', col, row };

    let extra = '';
    if (st && st.dmg) extra = `\n当前攻击：${st.dmg} · 射程：${st.range}` + (nextSt ? `\n下级攻击：${nextSt.dmg} · 射程：${nextSt.range}` : '（已满级！）');
    else if (st && st.goldPerSec) extra = `\n当前产金：🪙${st.goldPerSec}/秒` + (nextSt ? `\n下级产金：🪙${nextSt.goldPerSec}/秒` : '（已满级！）');
    else if (st && st.powerPerSec) extra = `\n当前产电：⚡${st.powerPerSec}/秒` + (nextSt ? `\n下级产电：⚡${nextSt.powerPerSec}/秒` : '（已满级！）');
    if (b.type === 'turret' && [3, 6, 9, 12].includes(b.level)) extra += '\n✨ 升级后立刻进化全新炫彩炮台外观！';

    $('up-title').textContent = `${def.icon} ${def.name} Lv.${b.level}${def.maxLevel > 1 ? ` / ${def.maxLevel}` : ''}`;
    $('up-desc').textContent = def.desc + extra;
    delBtn.classList.remove('hidden');
    delBtn.onclick = () => { dispatch({ type: 'demolish_cell', col, row }); audio.sfx('coin'); $('upgrade-modal').classList.add('hidden'); };
  }

  const canAfford = !max && room.gold >= upG && room.power >= upP;
  if (max) {
    upBtn.textContent = '✨ 已满级';
    upBtn.classList.add('cant-afford');
  } else {
    const costStr = [upG ? `🪙${upG}` : '', upP ? `⚡${upP}` : ''].filter(Boolean).join(' ');
    upBtn.textContent = canAfford ? `⬆️ 升级 ${costStr}` : `⬆️ 升级 ${costStr} (资源不足)`;
    if (!canAfford) upBtn.classList.add('cant-afford');
  }
  upBtn.onclick = () => {
    if (max) { showToast('已经升到最高满级啦！'); return; }
    if (!canAfford) { showToast(explainShortfall(room, upG, upP)); return; }
    dispatch(action); audio.sfx('upgrade'); $('upgrade-modal').classList.add('hidden');
  };
  $('upgrade-modal').classList.remove('hidden');
}

function renderWorldLabels() {
  const wrap = $('world-labels'); wrap.innerHTML = '';
  if (!inMatch || !state) return;
  const p = state.players[state.selfId];

  // 显示玩家自定义昵称（坐在控制台后方或走廊走动时）
  if (p) {
    const nx = p.roomId !== null ? state.rooms[p.roomId].deskX : p.x;
    const nz = p.roomId !== null ? state.rooms[p.roomId].deskZ - 0.48 : p.z;
    const npt = renderer.projectToScreen(nx, 2.05, nz);
    if (npt.visible && npt.x > 0 && npt.x < 500 && npt.y > 40 && npt.y < 820) {
      const nt = document.createElement('div');
      nt.className = 'w-tag nick-tag';
      nt.textContent = `⭐ ${state.customName || '丸子'}`;
      nt.style.left = `${npt.x}px`; nt.style.top = `${npt.y}px`;
      wrap.appendChild(nt);
    }
  }

  if (state.subPhase !== 'countdown') return;
  for (const r of state.rooms) {
    if (r.ownerId !== null) continue;
    const gx = r.x + 4.5, gz = r.z + 2.5;
    const pt = renderer.projectToScreen(gx, 1.15, gz);
    if (pt.visible && pt.x > -40 && pt.x < 520 && pt.y > 40 && pt.y < 820) {
      const tag = document.createElement('div');
      tag.className = 'w-tag';
      tag.textContent = `${r.giftIcon} ${r.giftName} · ${r.label}`;
      tag.style.left = `${pt.x}px`; tag.style.top = `${pt.y}px`;
      wrap.appendChild(tag);
    }
    if (p.insideRoomId === r.id) {
      const dp = renderer.projectToScreen(r.deskX, 1.75, r.deskZ);
      if (dp.visible) {
        const arr = document.createElement('div');
        arr.className = 'w-tag desk-arrow';
        arr.textContent = '⬇️ 走到这里锁门占领！';
        arr.style.left = `${dp.x}px`; arr.style.top = `${dp.y}px`;
        wrap.appendChild(arr);
      }
    }
  }
}

function renderMinimap() {
  const mm = $('minimap'); mm.innerHTML = '';
  for (const r of state.rooms) {
    const d = document.createElement('div');
    d.className = 'mm-room' + (r.isPlayer ? ' me' : (r.ownerId ? ' ai' : '')) + (!r.alive ? ' dead' : '');
    d.style.left = `${(r.x / config.W) * 100}%`; d.style.top = `${(r.z / config.H) * 100}%`;
    d.style.width = `${(r.w / config.W) * 100}%`; d.style.height = `${(r.h / config.H) * 100}%`;
    d.onclick = (e) => {
      e.stopPropagation();
      renderer.peekTarget = (renderer.peekTarget && renderer.peekTarget.id === r.id) ? null : { id: r.id, x: r.x + r.w / 2, z: r.z + r.h / 2 };
    };
    mm.appendChild(d);
  }
  for (const b of state.bosses) {
    const dot = document.createElement('div'); dot.className = 'mm-boss' + (b.isBig ? ' big' : '');
    dot.style.left = `${(b.x / config.W) * 100}%`; dot.style.top = `${(b.z / config.H) * 100}%`;
    mm.appendChild(dot);
  }
}

function updateHud() {
  if (!state) return;
  const p = state.players[state.selfId], room = p.roomId !== null ? state.rooms[p.roomId] : null;
  const isCd = state.subPhase === 'countdown';

  $('countdown-tip').classList.toggle('hidden', !isCd);
  $('joystick-zone').classList.toggle('hidden', !isCd || p.roomId !== null);
  $('btn-skip-cd').classList.toggle('hidden', p.roomId === null);
  $('bottom-bar').classList.toggle('hidden', isCd);
  $('btn-coop-gift').classList.toggle('hidden', !coop.connected);

  if (isCd) {
    const sec = Math.max(0, Math.ceil(state.countdownTicks / meta.tickRate));
    const cdSec = $('cd-sec'); if (cdSec) cdSec.textContent = sec;
    $('wave-pill').textContent = `选房中 ${sec}s`;
    if (p.roomId !== null) $('cd-tip-text').textContent = `✅ 已锁好「${room.label}」！点格子就能先建炮台/土豆，或点下方立刻开战！`;
    else $('cd-tip-text').innerHTML = `🏃 倒计时 <b id="cd-sec">${sec}</b>s · 用摇杆走过门口，6种户型各带免费神装！`;
  } else {
    $('wave-pill').textContent = `第 ${state.wave}/${state.totalWaves} 波 · ${Math.max(0, Math.ceil(state.waveTicksLeft / meta.tickRate))}s`;
  }

  const bp = $('boss-pill');
  bp.textContent = `👾 ${state.bosses.length}/${config.bossCap}`;
  bp.classList.toggle('warn', state.bosses.length >= 8 && state.bosses.length < 10);
  bp.classList.toggle('danger', state.bosses.length >= 10);
  $('gold-pill').textContent = `🪙 ${room ? room.gold : 0}`;
  $('power-pill').textContent = `⚡ ${room ? room.power : 0}`;
  $('btn-speed').textContent = `${state.speedMult}×速度`;

  for (let i = 0; i < 2; i++) {
    const rem = Math.max(0, Math.ceil((p.skillCds[i] - state.tick) / meta.tickRate));
    $(`btn-skill-${i}`).querySelector('.cd').textContent = rem > 0 ? `${rem}s` : '';
  }
  const repRem = Math.max(0, Math.ceil((p.repairCd - state.tick) / meta.tickRate));
  $('btn-repair').querySelector('.cd').textContent = repRem > 0 ? `${repRem}s` : '';
  const petRem = Math.max(0, Math.ceil((p.petSuperUntil - state.tick) / meta.tickRate));
  $('btn-feed-pet').querySelector('.cd').textContent = petRem > 0 ? `🔥${petRem}s` : '';

  for (const ev of state.events) {
    if (ev.id <= lastEventId) continue;
    lastEventId = ev.id;
    if (ev.kind === 'income' && ev.gold > 0) {
      spawnFloat(ev.x, 1.3, ev.z, `+${ev.gold}🪙`);
      if (ev.power > 0) spawnFloat(ev.x + 0.6, 1.5, ev.z, `+${ev.power}⚡`, 'pow');
    } else if (ev.kind === 'dmg') spawnFloat(ev.x, 1.2, ev.z, `-${ev.dmg}`, 'dmg');
    else if (ev.kind === 'boss_kill') { spawnFloat(ev.x, 1.4, ev.z, ev.txt || `+${ev.gold}🪙`); audio.sfx('coin'); }
    else if (ev.kind === 'big_boss_spawn') { showToast(`⚠️ 大 Boss「${ev.name}」来袭！`); audio.sfx('boss'); }
    else if (ev.kind === 'lucky' || ev.kind === 'crate') { showToast(ev.label || ev.msg); audio.sfx('coin'); }
    else if (ev.kind === 'skill' || ev.kind === 'dragon_fire' || ev.kind === 'pet_bark' || ev.kind === 'pet_cat' || ev.kind === 'pet_mouse' || ev.kind === 'feed_pet' || ev.kind === 'repair') {
      if (ev.txt) spawnFloat(ev.x, 1.4, ev.z, ev.txt, 'skill');
      if (ev.kind === 'skill' && ev.txt && ev.txt.includes('照明弹')) showToast('🏮 星光照明弹升空！全炮台伤害+45%，Boss减速！');
    } else if (ev.kind === 'claim') { showToast(`🔒 已锁门占领房间！获得 ${ev.gift}`); audio.sfx('upgrade'); }
    else if (ev.kind === 'door_hit') audio.sfx('hit');
    else if (ev.kind === 'win' || ev.kind === 'loss') showResultModal();
  }

  renderWorldLabels();
  if (state.tick % 10 === 0) renderMinimap();
}

function showResultModal() {
  save.coins += state.earnedMetaCoins;
  if (state.result === 'win' && state.mode === 'level' && state.level >= save.unlockedLevel && save.unlockedLevel < 18) save.unlockedLevel = state.level + 1;
  persistSave();
  audio.sfx(state.result === 'win' ? 'win' : 'loss');
  const pct = Math.round((state.wavesCleared / Math.max(1, state.totalWaves)) * 100);
  $('res-title').textContent = state.result === 'win' ? '🎉 胜利通关！' : '💔 挑战失败';
  $('res-reason').textContent = state.result === 'win' ? '成功守住萌屋，击败所有 Boss！' : (state.lossReason || '再接再厉！');
  $('res-stats').innerHTML = `
    <div>通关进度：<b>${state.wavesCleared} / ${state.totalWaves} 波 (${pct}%)</b></div>
    <div>击杀大小 Boss：<b>${state.kills} 只</b></div>
    <div>按进度结算金币：<b>+🪙 ${state.earnedMetaCoins}</b></div>
    <div>当前总钱包：<b>🪙 ${save.coins}</b></div>
  `;
  $('result-modal').classList.remove('hidden');
}

// 绑定封面页 & 大厅事件
$('btn-enter-lobby').onclick = () => {
  audio.unlock();
  $('cover-screen').classList.add('hidden');
  $('lobby').classList.remove('hidden');
  renderLobby();
};
$('input-nickname').addEventListener('input', (e) => {
  save.nickname = e.target.value.trim().slice(0, 10);
  persistSave();
});
document.querySelectorAll('.mode-tab').forEach(b => {
  b.onclick = () => { save.uiTab = b.dataset.mode; if (b.dataset.mode === 'level' || b.dataset.mode === 'gold') save.mode = b.dataset.mode; persistSave(); renderLobby(); };
});
$('lv-prev').onclick = () => { save.selectedLevel = Math.max(1, save.selectedLevel - 1); persistSave(); renderLobby(); };
$('lv-next').onclick = () => { save.selectedLevel = Math.min(18, save.selectedLevel + 1); persistSave(); renderLobby(); };
$('ai-minus').onclick = () => { save.aiCount = Math.max(0, save.aiCount - 1); persistSave(); renderLobby(); };
$('ai-plus').onclick = () => { save.aiCount = Math.min(5, save.aiCount + 1); persistSave(); renderLobby(); };
$('start').onclick = () => startMatch();
$('btn-open-shop').onclick = () => { renderShop(); $('shop-modal').classList.remove('hidden'); };
$('close-shop').onclick = () => $('shop-modal').classList.add('hidden');
document.querySelectorAll('#shop-tabs .tab-btn').forEach(b => {
  b.onclick = () => { selectedShopTab = b.dataset.stab; document.querySelectorAll('#shop-tabs .tab-btn').forEach(x => x.classList.toggle('active', x === b)); renderShop(); };
});
$('close-build').onclick = () => $('build-modal').classList.add('hidden');
$('close-upgrade').onclick = () => $('upgrade-modal').classList.add('hidden');
$('btn-skip-cd').onclick = () => { dispatch({ type: 'skip_countdown' }); audio.sfx('boss'); };
$('btn-speed').onclick = () => dispatch({ type: 'toggle_speed' });
$('btn-mute').onclick = () => { $('btn-mute').textContent = audio.toggleMute() ? '🔇' : '🔊'; };
$('btn-home').onclick = () => { inMatch = false; $('hud-root').classList.add('hidden'); $('world-labels').innerHTML = ''; $('lobby').classList.remove('hidden'); renderLobby(); };
$('btn-skill-0').onclick = () => { dispatch({ type: 'use_skill', slot: 0 }); audio.sfx('skill'); };
$('btn-skill-1').onclick = () => { dispatch({ type: 'use_skill', slot: 1 }); audio.sfx('skill'); };
$('btn-feed-pet').onclick = () => {
  const room = state?.rooms[state.players[state.selfId]?.roomId];
  if (room && room.gold < 45) { showToast(`喂宠物粮需要 🪙45 金币，当前还差 🪙${45 - room.gold}！`); return; }
  dispatch({ type: 'feed_pet' }); audio.sfx('pet');
};
$('btn-repair').onclick = () => { dispatch({ type: 'repair' }); audio.sfx('upgrade'); };
$('btn-coop-gift').onclick = () => dispatch({ type: 'coop_gift', amount: 50 });
$('btn-replay').onclick = () => startMatch();
$('btn-res-lobby').onclick = () => { inMatch = false; $('result-modal').classList.add('hidden'); $('hud-root').classList.add('hidden'); $('lobby').classList.remove('hidden'); renderLobby(); };
$('btn-host-room').onclick = () => coop.hostRoom();
$('btn-join-room').onclick = () => coop.joinRoom($('input-room-code').value);

// 画布点击：仅在占领房间后点击自己房间的 '+' 空格/建筑/控制桌/门
canvas.addEventListener('pointerdown', (e) => {
  if (!inMatch || !state || state.result) return;
  audio.unlock();
  const myRoomId = state.players[state.selfId].roomId;
  if (myRoomId === null) {
    showToast('🏃 请用下方摇杆亲自走进房间靠近桌子占领！');
    return;
  }
  const hit = renderer.pick(e.clientX, e.clientY);
  if (!hit || hit.roomId !== myRoomId) return;
  if (hit.pickKind === 'desk') openUpgradeModal('desk');
  else if (hit.pickKind === 'door') openUpgradeModal('door');
  else if (hit.pickKind === 'cell') {
    const room = state.rooms[myRoomId];
    if (hit.col === room.deskCol && hit.row === room.deskRow) { openUpgradeModal('desk'); return; }
    const cell = room.cells[hit.row * config.roomCols + hit.col];
    if (!cell || cell.blocked) return;
    if (cell.building) openUpgradeModal('cell', hit.col, hit.row);
    else openBuildModal(hit.col, hit.row);
  }
});

// 虚拟摇杆 & 键盘走动
const joyZone = $('joystick-zone'), joyKnob = $('joystick-knob');
let joyActive = false, joyOrigin = { x: 0, y: 0 };
joyZone.addEventListener('pointerdown', (e) => {
  joyActive = true;
  const r = joyZone.getBoundingClientRect();
  joyOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  joyZone.setPointerCapture(e.pointerId);
});
joyZone.addEventListener('pointermove', (e) => {
  if (!joyActive) return;
  const dx = e.clientX - joyOrigin.x, dy = e.clientY - joyOrigin.y;
  const dist = Math.min(30, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
  joyKnob.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
  dispatch({ type: 'move', dx: (Math.cos(ang) * dist) / 30, dz: (Math.sin(ang) * dist) / 30 });
});
const endJoy = () => { joyActive = false; joyKnob.style.transform = ''; dispatch({ type: 'move', dx: 0, dz: 0 }); };
joyZone.addEventListener('pointerup', endJoy);
joyZone.addEventListener('pointercancel', endJoy);

const keys = new Set();
window.addEventListener('keydown', (e) => { keys.add(e.key.toLowerCase()); updateKeyMove(); });
window.addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); updateKeyMove(); });
function updateKeyMove() {
  if (!inMatch || !state || state.subPhase !== 'countdown') return;
  let dx = 0, dz = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dz += 1;
  dispatch({ type: 'move', dx, dz });
}

window.addEventListener('resize', () => renderer.resize());

function loop(ts) {
  requestAnimationFrame(loop);
  if (!lastTs) lastTs = ts;
  const dt = Math.min(100, ts - lastTs);
  lastTs = ts;

  if (inMatch && state) {
    const stepMs = 1000 / meta.tickRate;
    accMs += dt * state.speedMult;
    let steps = 0;
    while (accMs >= stepMs && steps < 6 && !state.result) {
      state = applyAction(state, null, { type: 'tick' }, { tick: state.tick + 1 });
      accMs -= stepMs; steps++;
    }
    renderer.sync(state);
    updateHud();
  } else {
    if (!state) state = setup({ tick: 0 }, ['player-1'], { level: save.selectedLevel });
    renderer.sync(state);
  }
}

window.__omGame = {
  getState: () => state,
  getStats: () => state ? { score: state.score, kills: state.kills, wave: state.wave, bosses: state.bosses.length } : null,
  sendAction: (a) => dispatch(a),
  start: () => startMatch(),
  restart: () => startMatch(),
  runSelfTests() {
    const checks = [];
    const lv1 = getLevelConfig(1), lv2 = getLevelConfig(2), lv3 = getLevelConfig(3), lv18 = getLevelConfig(18);
    checks.push({ name: 'level_wave_progression_1_to_18', pass: lv1.waves === 15 && lv2.waves === 20 && lv3.waves === 23 && lv18.waves === 45, detail: `Lv1=${lv1.waves}, Lv2=${lv2.waves}, Lv3=${lv3.waves}, Lv18=${lv18.waves}` });
    let s = setup({ tick: 0 }, ['p1'], { level: 1, aiCount: 2, skills: ['overclock', 'flare'] });
    s = applyAction(s, 'p1', { type: 'claim_room', roomId: 1 }, { tick: 1 });
    s = applyAction(s, 'p1', { type: 'skip_countdown' }, { tick: 2 });
    const occupied = s.rooms.filter(r => r.ownerId !== null).length;
    checks.push({ name: 'ai_count_and_no_empty_room_targets', pass: occupied === 3 && s.bosses.every(b => b.targetRoomId === null || s.rooms[b.targetRoomId].ownerId !== null), detail: `occupied=${occupied}` });
    // 验证 Lv.15 炮台升级、招财土豆、照明弹技能与差异化户型
    const r1 = s.rooms[1];
    r1.gold = 9999999; r1.power = 9999999;
    s = applyAction(s, 'p1', { type: 'build', col: 1, row: 6, buildingType: 'turret' }, { tick: 3 });
    for (let i = 0; i < 14; i++) s = applyAction(s, 'p1', { type: 'upgrade_cell', col: 1, row: 6 }, { tick: 4 + i });
    s = applyAction(s, 'p1', { type: 'build', col: 2, row: 4, buildingType: 'potato' }, { tick: 20 });
    s = applyAction(s, 'p1', { type: 'use_skill', slot: 1 }, { tick: 21 });
    const turretLv = s.rooms[1].cells[6 * config.roomCols + 1].building?.level || 0;
    const hasBlockedShapes = s.rooms.some(r => r.cells.some(c => c.blocked));
    checks.push({ name: 'turret_lv15_potato_flare_and_room_shapes', pass: turretLv === 15 && s.flareUntil > 21 && hasBlockedShapes, detail: `turretLv=${turretLv}, flareUntil=${s.flareUntil}, shapes=${hasBlockedShapes}` });
    let sLow = setup({ tick: 0 }, ['p1'], { level: 1 });
    sLow = applyAction(sLow, 'p1', { type: 'claim_room', roomId: 0 }, { tick: 1 });
    sLow = applyAction(sLow, 'p1', { type: 'skip_countdown' }, { tick: 2 });
    sLow.wavesCleared = 3; while (sLow.bosses.length < 12) sLow.bosses.push({ ...sLow.bosses[0], id: 900 + sLow.bosses.length });
    sLow = applyAction(sLow, null, { type: 'tick' }, { tick: 3 });
    let sHigh = setup({ tick: 0 }, ['p1'], { level: 1 });
    sHigh = applyAction(sHigh, 'p1', { type: 'claim_room', roomId: 0 }, { tick: 1 });
    sHigh = applyAction(sHigh, 'p1', { type: 'skip_countdown' }, { tick: 2 });
    sHigh.wavesCleared = 12; while (sHigh.bosses.length < 12) sHigh.bosses.push({ ...sHigh.bosses[0], id: 900 + sHigh.bosses.length });
    sHigh = applyAction(sHigh, null, { type: 'tick' }, { tick: 3 });
    checks.push({ name: 'boss_cap_12_and_proportional_reward', pass: sLow.result === 'loss' && sHigh.result === 'loss' && sHigh.earnedMetaCoins > sLow.earnedMetaCoins * 2, detail: `20%=${sLow.earnedMetaCoins}, 80%=${sHigh.earnedMetaCoins}` });
    return checks;
  },
};

renderLobby();
requestAnimationFrame(loop);
