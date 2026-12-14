// 《萌屋守卫战 3D精制版 v3》2.5D/3D 高清序列帧渲染引擎
// 特性：18套6帧透明序列帧动画 + 6种差异化户型 + 68°高俯角低前墙（第1排炮台100%无遮挡）+ Lv.1-15外观进化 + 受击闪白/震屏/照明弹
import * as THREE from './vendor/three.module.min.js';
import { MAPS, CHARACTERS } from './data.js';
import { config } from './logic.js';

const texLoader = new THREE.TextureLoader();
const staticTexCache = new Map();
const badgeTexCache = new Map();

function getStaticTex(filename) {
  if (!staticTexCache.has(filename)) {
    const tex = texLoader.load(`./assets/sprites/${filename}`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    staticTexCache.set(filename, tex);
  }
  return staticTexCache.get(filename);
}

// 每个动画角色/宠物/Boss 拥有独立 UV offset 的 6 帧水平序列帧纹理（浏览器自动复用图片缓存）
function createAnimTex(filename, frames = 6) {
  const tex = texLoader.load(`./assets/sprites/${filename}`);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1 / frames, 1);
  tex.offset.set(0, 0);
  return tex;
}

function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

function getLevelBadgeTex(level) {
  const key = `lv-${level}`;
  if (!badgeTexCache.has(key)) {
    const bg = level >= 13 ? '#ff4081' : level >= 10 ? '#00bfa5' : level >= 7 ? '#ab47bc' : level >= 4 ? '#ff9100' : '#42a5f5';
    const tex = makeCanvasTex(96, 44, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, 16); ctx.fill();
      ctx.strokeStyle = '#fff9e6'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`Lv.${level}`, w / 2, h / 2 + 1);
    });
    badgeTexCache.set(key, tex);
  }
  return badgeTexCache.get(key);
}

const SHADOW_TEX = makeCanvasTex(128, 128, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(38, 24, 48, 0.42)'); g.addColorStop(0.65, 'rgba(38, 24, 48, 0.16)'); g.addColorStop(1, 'rgba(38, 24, 48, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
});

function createShadowBlob(radius = 0.45) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 1.45),
    new THREE.MeshBasicMaterial({ map: SHADOW_TEX, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2; m.position.y = 0.03; return m;
}

const MAP_THEMES = {
  dorm:        { bg: 0x322b44, hall: '#3d3454', woodA: '#d9ad80', woodB: '#d1a274', wall: 0xf4ecdc, wallInner: 0xe6dac4, pillar: 0x99d6c8, deco: 0xdcc7ab, border: 'rgba(255,248,235,0.52)' },
  bakery:      { bg: 0x3b2438, hall: '#4a2e47', woodA: '#f2bfd0', woodB: '#eab1c5', wall: 0xfff3f7, wallInner: 0xfadbe6, pillar: 0xffc87c, deco: 0xf5c6d8, border: 'rgba(255,250,252,0.58)' },
  castle:      { bg: 0x223047, hall: '#2b3d59', woodA: '#c9d9eb', woodB: '#bdd0e6', wall: 0xf2f7fc, wallInner: 0xdde8f5, pillar: 0x89b7e8, deco: 0xb0cae6, border: 'rgba(255,255,255,0.52)' },
  library:     { bg: 0x251f40, hall: '#302852', woodA: '#c4a482', woodB: '#ba9875', wall: 0xe8dff5, wallInner: 0xd6c7eb, pillar: 0xffcf6e, deco: 0xc2b2db, border: 'rgba(255,245,220,0.48)' },
  observatory: { bg: 0x1a2a47, hall: '#22375c', woodA: '#a9c8e8', woodB: '#9cbfdf', wall: 0xedf6ff, wallInner: 0xd6e8fa, pillar: 0xffe484, deco: 0xb8d4f0, border: 'rgba(255,255,255,0.55)' },
};

function makeWoodTileTex(baseHex, borderCol, showPlus) {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(120, 75, 35, 0.08)'; for (let x = 24; x < w; x += 64) ctx.fillRect(x, 0, 4, h);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.08)'; for (let x = 28; x < w; x += 64) ctx.fillRect(x, 0, 3, h);
    if (showPlus) {
      ctx.strokeStyle = borderCol; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 22); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 242, 0.68)';
      ctx.beginPath(); ctx.roundRect(w / 2 - 26, h / 2 - 7, 52, 14, 7); ctx.fill();
      ctx.beginPath(); ctx.roundRect(w / 2 - 7, h / 2 - 26, 14, 52, 7); ctx.fill();
    }
  });
}

function makeHallTex(baseHex) {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
  });
}

function createStaticSpriteNode(filename, scaleW, scaleH, yOffset = 0, renderOrder = 5) {
  const g = new THREE.Group();
  const mat = new THREE.SpriteMaterial({ map: getStaticTex(filename), transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scaleW, scaleH, 1); sp.center.set(0.5, 0.08);
  sp.position.y = yOffset; sp.renderOrder = renderOrder;
  g.userData.sprite = sp; g.userData.baseW = scaleW; g.userData.baseH = scaleH;
  g.add(sp); return g;
}

function createAnimSpriteNode(filename, scaleW, scaleH, yOffset = 0, renderOrder = 14, frames = 6) {
  const g = new THREE.Group();
  const tex = createAnimTex(filename, frames);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scaleW, scaleH, 1); sp.center.set(0.5, 0.08);
  sp.position.y = yOffset; sp.renderOrder = renderOrder;
  g.userData.sprite = sp; g.userData.animTex = tex; g.userData.frames = frames;
  g.userData.baseW = scaleW; g.userData.baseH = scaleH;
  g.add(sp); return g;
}

function stepSpriteAnim(group, frameIdx, flipX = false, squash = 0) {
  const tex = group.userData.animTex;
  if (tex) {
    const frames = group.userData.frames || 6;
    const f = ((frameIdx | 0) % frames + frames) % frames;
    if (flipX) { tex.repeat.set(-1 / frames, 1); tex.offset.x = (f + 1) / frames; }
    else { tex.repeat.set(1 / frames, 1); tex.offset.x = f / frames; }
  }
  const sp = group.userData.sprite;
  if (sp && group.userData.baseW) {
    sp.scale.set(group.userData.baseW * (1 + squash), group.userData.baseH * (1 - squash * 0.8), 1);
  }
}

function buildingSpriteFile(type, level = 1) {
  if (type === 'turret') {
    if (level >= 13) return 'b_turret_t5.png';
    if (level >= 10) return 'b_turret_t4.png';
    if (level >= 7) return 'b_turret_t3.png';
    if (level >= 4) return 'b_turret_t2.png';
    if (level >= 2) return 'b_turret_blue.png';
    return 'b_turret_purple.png';
  }
  if (type === 'potato') {
    if (level >= 9) return 'b_potato_t3.png';
    if (level >= 5) return 'b_potato_t2.png';
    return 'b_potato_t1.png';
  }
  if (type === 'generator') {
    if (level >= 9) return 'b_gen_t3.png';
    if (level >= 5) return 'b_gen_t2.png';
    return 'b_generator.png';
  }
  if (type === 'mine1' || type === 'mine2' || type === 'mine3') return 'b_mine.png';
  if (type === 'repair') return 'b_repair.png';
  if (type === 'ac') return 'b_ac.png';
  return 'b_shield.png';
}

function doorSpriteFile(doorLevel = 1) {
  if (doorLevel >= 11) return 'b_door_t3.png';
  if (doorLevel >= 6) return 'b_door_t2.png';
  return 'b_door.png';
}

const ANIM_BOSS_MAP = {
  goblin: 'anim_boss_goblin.png',
  slime: 'anim_boss_slime.png',
  imp: 'anim_boss_imp.png',
  mini_plush: 'anim_boss_mini_plush.png',
  bat: 'anim_boss_bat.png',
  plushie_butcher: 'anim_boss_plushie_butcher.png',
  clockwork_king: 'anim_boss_clockwork_king.png',
  shadow_owl: 'anim_boss_shadow_owl.png',
  starlight_phantom: 'anim_boss_starlight_phantom.png',
  gold_thief: 'anim_boss_mini_plush.png',
};

function staticBossSpriteFile(templateId) {
  if (templateId === 'gingerbread_golem' || templateId === 'golden_piggy') return 'boss_gingerbread_golem.png';
  return 'boss_plushie_butcher.png';
}

export class GameRenderer3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 9 / 16, 0.5, 160);
    this.camTarget = new THREE.Vector3(10, 0, 10.5); this.camDist = 25;
    this.raycaster = new THREE.Raycaster(); this.pickables = [];
    this.mapGroup = new THREE.Group(); this.scene.add(this.mapGroup);
    this.buildingMeshes = new Map(); this.bossMeshes = new Map(); this.projMeshes = new Map();
    this.doorMeshes = new Map(); this.aiMeshes = new Map();
    this.playerMesh = null; this.petMesh = null; this.flareOrb = null;
    this.currentMapId = null; this.currentCharId = null; this.currentPetId = null; this.peekTarget = null;
    this.initLights(); this.resize();
  }

  initLights() {
    this.hemiLight = new THREE.HemisphereLight(0xfffaf4, 0x5c4b7a, 1.38);
    this.scene.add(this.hemiLight);
    this.dirLight = new THREE.DirectionalLight(0xfff7e6, 0.88);
    this.dirLight.position.set(6, 22, 12);
    this.scene.add(this.dirLight);
  }

  resize() {
    const w = this.canvas.clientWidth || 390, h = this.canvas.clientHeight || 844;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  computeFitDistance(worldWidth) {
    const vFov = (this.camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    return (worldWidth / 2) / Math.tan(hFov / 2);
  }

  projectToScreen(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const w = this.canvas.clientWidth || 390, h = this.canvas.clientHeight || 844;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 };
  }

  buildMap(state) {
    while (this.mapGroup.children.length) this.mapGroup.remove(this.mapGroup.children[0]);
    this.pickables = []; this.doorMeshes.clear(); this.buildingMeshes.clear(); this.aiMeshes.clear();
    const map = MAPS[state.mapIndex] || MAPS[0], theme = MAP_THEMES[map.id] || MAP_THEMES.dorm;
    this.currentMapId = map.id; this.scene.background = new THREE.Color(theme.bg);

    const hallTex = makeHallTex(theme.hall);
    hallTex.wrapS = hallTex.wrapT = THREE.RepeatWrapping; hallTex.repeat.set(14, 22);
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(config.W + 10, config.H + 10), new THREE.MeshBasicMaterial({ map: hallTex }));
    hall.rotation.x = -Math.PI / 2; hall.position.set(config.W / 2, -0.02, config.H / 2);
    this.mapGroup.add(hall);

    for (const pad of state.healPads) {
      const pMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.0, 0.08, 22),
        new THREE.MeshStandardMaterial({ color: 0x4dd0e1, emissive: 0x00838f, emissiveIntensity: 0.7 })
      );
      pMesh.position.set(pad.x, 0.03, pad.z); this.mapGroup.add(pMesh);
    }

    const tileA = makeWoodTileTex(theme.woodA, theme.border, true);
    const tileB = makeWoodTileTex(theme.woodB, theme.border, true);
    const tilePlain = makeWoodTileTex(theme.woodA, theme.border, false);
    const tileGeo = new THREE.PlaneGeometry(0.99, 0.99);
    const wallMat = new THREE.MeshStandardMaterial({ color: theme.wall, roughness: 0.45 });
    const innerMat = new THREE.MeshStandardMaterial({ color: theme.wallInner, roughness: 0.55 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: theme.pillar, roughness: 0.35 });
    const decoMat = new THREE.MeshStandardMaterial({ color: theme.deco, roughness: 0.5 });

    for (const r of state.rooms) {
      for (let row = 0; row < r.h; row++) {
        for (let col = 0; col < r.w; col++) {
          const cell = r.cells[row * config.roomCols + col];
          const wx = r.x + col + 0.5, wz = r.z + row + 0.5;
          if (cell && cell.blocked) {
            // 差异化户型的专属拐角柱 / 装饰方块（不可建，直观呈现 L型/双柱/拱门/堡垒 轮廓！）
            const base = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.42, 0.94), decoMat);
            base.position.set(wx, 0.21, wz);
            const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), pillarMat);
            cap.position.set(wx, 0.48, wz);
            this.mapGroup.add(base, cap);
            continue;
          }
          const isDeskArea = (row === r.deskRow && col === r.deskCol) || (row === 0 && col === r.deskCol);
          const tile = new THREE.Mesh(tileGeo, new THREE.MeshBasicMaterial({ map: isDeskArea ? tilePlain : ((row + col) % 2 === 0 ? tileA : tileB) }));
          tile.rotation.x = -Math.PI / 2; tile.position.set(wx, 0.01, wz);
          tile.userData = { pickKind: 'cell', roomId: r.id, col, row };
          this.mapGroup.add(tile); this.pickables.push(tile);
        }
      }

      const backWallH = 0.82, frontWallH = 0.34; // 前墙压低，确保第1排（row 6）炮台100%无遮挡且好点！
      const addWall = (w, h, d, x, z, isBack = false) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), isBack ? innerMat : wallMat); m.position.set(x, h / 2, z);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.11, d + 0.04), wallMat); cap.position.set(x, h + 0.05, z);
        this.mapGroup.add(m, cap);
      };
      addWall(r.w + 0.36, backWallH, 0.34, r.x + r.w / 2, r.z - 0.14, true);
      addWall(0.32, backWallH * 0.85, r.h + 0.18, r.x - 0.14, r.z + r.h / 2);
      addWall(0.32, backWallH * 0.85, r.h + 0.18, r.x + r.w + 0.14, r.z + r.h / 2);
      addWall(2.05, frontWallH, 0.28, r.x + 1.0, r.z + r.h + 0.12);
      addWall(2.05, frontWallH, 0.28, r.x + r.w - 1.0, r.z + r.h + 0.12);

      const pGeoBack = new THREE.BoxGeometry(0.48, backWallH + 0.2, 0.48);
      const pGeoFront = new THREE.BoxGeometry(0.44, frontWallH + 0.18, 0.44);
      [[r.x - 0.14, r.z - 0.14, true], [r.x + r.w + 0.14, r.z - 0.14, true], [r.x - 0.14, r.z + r.h + 0.12, false], [r.x + r.w + 0.14, r.z + r.h + 0.12, false]].forEach(([px, pz, isBack]) => {
        const pm = new THREE.Mesh(isBack ? pGeoBack : pGeoFront, pillarMat);
        pm.position.set(px, (isBack ? backWallH + 0.2 : frontWallH + 0.18) / 2, pz);
        this.mapGroup.add(pm);
      });

      const deskGroup = createStaticSpriteNode('b_desk.png', 1.62, 1.28, 0.04, 16);
      deskGroup.position.set(r.deskX, 0, r.deskZ + 0.36);
      deskGroup.add(createShadowBlob(0.75));
      this.mapGroup.add(deskGroup);
      const deskHit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
      deskHit.position.set(r.deskX, 0.45, r.deskZ + 0.2); deskHit.userData = { pickKind: 'desk', roomId: r.id };
      this.mapGroup.add(deskHit); this.pickables.push(deskHit);

      const doorGroup = new THREE.Group();
      const doorSpNode = createStaticSpriteNode('b_door.png', 1.98, 1.45, 0.02, 18);
      doorGroup.userData.doorSprite = doorSpNode.userData.sprite;
      doorGroup.userData.doorTierFile = 'b_door.png';
      doorGroup.add(doorSpNode);

      const shield = new THREE.Mesh(new THREE.SphereGeometry(1.12, 18, 14), new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.35 }));
      shield.position.y = 0.55; shield.visible = false; doorGroup.userData.shield = shield; doorGroup.add(shield);

      const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.16), new THREE.MeshBasicMaterial({ color: 0x1e1633 }));
      hpBg.position.set(0, 1.56, 0.15); hpBg.rotation.x = -Math.PI * 0.28;
      const hpFill = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.1), new THREE.MeshBasicMaterial({ color: 0x69f0ae }));
      hpFill.position.set(0, 1.57, 0.17); hpFill.rotation.x = -Math.PI * 0.28;
      doorGroup.userData.hpFill = hpFill; doorGroup.add(hpBg, hpFill);

      const doorHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
      doorHit.position.y = 0.5; doorHit.userData = { pickKind: 'door', roomId: r.id };
      doorGroup.add(doorHit); this.pickables.push(doorHit);
      doorGroup.position.set(r.doorX, 0, r.doorZ + 0.16);
      this.mapGroup.add(doorGroup); this.doorMeshes.set(r.id, doorGroup);
    }

    // 照明弹悬浮灯笼特效对象
    if (!this.flareOrb) {
      this.flareOrb = createStaticSpriteNode('prop_flare.png', 1.5, 1.5, 0, 28);
      this.flareOrb.visible = false;
      this.scene.add(this.flareOrb);
    }
  }

  pick(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1, ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera({ x: nx, y: ny }, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    return hits.length > 0 ? hits[0].object.userData : null;
  }

  sync(state) {
    const map = MAPS[state.mapIndex] || MAPS[0];
    if (this.currentMapId !== map.id) this.buildMap(state);

    // 主角：6帧透明序列帧动画
    if (!this.playerMesh || this.currentCharId !== state.charId) {
      if (this.playerMesh) this.scene.remove(this.playerMesh);
      this.playerMesh = createAnimSpriteNode(`anim_char_${state.charId}.png`, 1.72, 1.72, 0.04, 15, 6);
      this.playerMesh.add(createShadowBlob(0.46));
      this.scene.add(this.playerMesh); this.currentCharId = state.charId;
    }
    // 宠物：6帧透明序列帧动画
    if (!this.petMesh || this.currentPetId !== state.petId) {
      if (this.petMesh) this.scene.remove(this.petMesh);
      this.petMesh = createAnimSpriteNode(`anim_pet_${state.petId}.png`, 1.06, 1.06, 0.04, 17, 6);
      this.petMesh.add(createShadowBlob(0.35));
      const aura = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.56, 22), new THREE.MeshBasicMaterial({ color: 0xffeb3b, side: THREE.DoubleSide }));
      aura.rotation.x = -Math.PI / 2; aura.position.y = 0.04; aura.visible = false;
      this.petMesh.userData.aura = aura; this.petMesh.add(aura);
      this.scene.add(this.petMesh); this.currentPetId = state.petId;
    }

    const p = state.players[state.selfId], moving = Math.hypot(p.dx, p.dz) > 0.05;
    const playerFrame = Math.floor(state.tick / (moving ? 3 : 6)) % 6;
    const petFrame = Math.floor(state.tick / 4) % 6;
    const bounce = Math.abs(Math.sin(state.tick * 0.24)) * (moving ? 0.14 : 0.03);
    const squash = Math.sin(state.tick * (moving ? 0.35 : 0.16)) * (moving ? 0.06 : 0.025);
    stepSpriteAnim(this.playerMesh, playerFrame, p.dx < -0.1, squash);
    stepSpriteAnim(this.petMesh, petFrame, p.dx < -0.1, Math.sin(state.tick * 0.28) * 0.04);

    if (p.roomId !== null) {
      const r = state.rooms[p.roomId];
      this.playerMesh.position.set(r.deskX, 0.24 + bounce * 0.35, r.deskZ - 0.48);
      this.petMesh.position.set(r.deskX + 1.22, Math.abs(Math.sin(state.tick * 0.26)) * 0.07, r.deskZ + 0.18);
    } else {
      this.playerMesh.position.set(p.x, bounce, p.z);
      this.petMesh.position.set(p.petX, Math.abs(Math.sin(state.tick * 0.26)) * 0.07, p.petZ);
    }
    if (this.petMesh.userData.aura) {
      this.petMesh.userData.aura.visible = state.tick < p.petSuperUntil;
      this.petMesh.userData.aura.rotation.z += 0.09;
    }

    // 房间门（支持 Lv.1-15 三档外观升级）+ AI 陪伴角色（6帧动画）+ 建筑（Lv.1-15 五档炮台 + 三档土豆/发电机 + 等级徽章）
    const activeKeys = new Set();
    for (const r of state.rooms) {
      const dg = this.doorMeshes.get(r.id);
      if (dg) {
        const locked = r.ownerId !== null && r.alive; dg.visible = locked;
        if (locked) {
          const wantDoor = doorSpriteFile(r.doorLevel);
          if (dg.userData.doorTierFile !== wantDoor) {
            dg.userData.doorSprite.material.map = getStaticTex(wantDoor);
            dg.userData.doorSprite.material.needsUpdate = true;
            dg.userData.doorTierFile = wantDoor;
          }
          dg.position.x = r.doorX + (r.doorShake > 0 ? Math.sin(state.tick * 2.6) * 0.14 : 0);
          const pct = Math.max(0.01, r.doorHp / Math.max(1, r.doorMaxHp));
          dg.userData.hpFill.scale.x = pct;
          dg.userData.hpFill.material.color.setHex(pct > 0.5 ? 0x69f0ae : (pct > 0.25 ? 0xffd54f : 0xff5252));
          dg.userData.shield.visible = state.tick < r.shieldUntil;
        }
      }
      if (!r.isPlayer && r.ownerId && r.alive) {
        let aim = this.aiMeshes.get(r.id);
        if (!aim) {
          const aiChar = CHARACTERS[(r.id + 1) % CHARACTERS.length];
          aim = createAnimSpriteNode(`anim_char_${aiChar.id}.png`, 1.62, 1.62, 0.04, 14, 6);
          aim.position.set(r.deskX, 0.24, r.deskZ - 0.48);
          this.mapGroup.add(aim); this.aiMeshes.set(r.id, aim);
        }
        stepSpriteAnim(aim, Math.floor((state.tick + r.id * 7) / 6) % 6, false, Math.sin((state.tick + r.id * 5) * 0.15) * 0.02);
      }
      for (const c of r.cells) {
        if (!c.building) continue;
        const key = `${r.id}-${c.col}-${c.row}-${c.building.type}-${c.building.level}`; activeKeys.add(key);
        let bm = this.buildingMeshes.get(key);
        if (!bm) {
          const isTurret = c.building.type === 'turret';
          const sz = isTurret ? 1.12 + Math.min(0.28, (c.building.level - 1) * 0.022) : 1.12;
          bm = createStaticSpriteNode(buildingSpriteFile(c.building.type, c.building.level), sz, sz, 0.04, 13);
          bm.add(createShadowBlob(0.44));
          if (c.building.level >= 2) {
            const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: getLevelBadgeTex(c.building.level), transparent: true, depthWrite: false }));
            badge.scale.set(0.56, 0.26, 1);
            badge.position.set(0.32, 0.22, 0.22);
            badge.renderOrder = 20;
            bm.add(badge);
          }
          bm.position.set(r.x + c.col + 0.5, 0, r.z + c.row + 0.5);
          this.mapGroup.add(bm); this.buildingMeshes.set(key, bm);
        }
        const firePulse = (c.building.type === 'turret' && c.building.fireCd > 18) ? 1.14 : 1.0;
        const potatoBob = c.building.type === 'potato' ? Math.abs(Math.sin(state.tick * 0.14 + c.col)) * 0.06 : 0;
        bm.position.y = potatoBob;
        bm.scale.set(firePulse, firePulse, 1);
      }
    }
    for (const [k, m] of this.buildingMeshes.entries()) if (!activeKeys.has(k)) { this.mapGroup.remove(m); this.buildingMeshes.delete(k); }

    // Bosses：9 只 6 帧序列帧动画 + 受击闪白 + 攻击前摇红圈
    const bossIds = new Set();
    for (const b of state.bosses) {
      bossIds.add(b.id);
      let bm = this.bossMeshes.get(b.id);
      if (!bm) {
        const sz = b.isBig ? 2.18 : 1.42;
        const animFile = ANIM_BOSS_MAP[b.templateId];
        bm = animFile
          ? createAnimSpriteNode(animFile, sz, sz, 0.05, 22, 6)
          : createStaticSpriteNode(staticBossSpriteFile(b.templateId), sz, sz, 0.05, 22);
        bm.add(createShadowBlob(b.isBig ? 0.65 : 0.42));
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), new THREE.MeshBasicMaterial({ color: 0xff1744, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.visible = false; bm.userData.telegraph = ring; bm.add(ring);
        const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(b.isBig ? 1.5 : 1.0, 0.16), new THREE.MeshBasicMaterial({ color: 0x1e1633 }));
        hpBg.position.set(0, sz + 0.42, 0.1); hpBg.rotation.x = -Math.PI * 0.28;
        const hpFill = new THREE.Mesh(new THREE.PlaneGeometry(b.isBig ? 1.42 : 0.94, 0.11), new THREE.MeshBasicMaterial({ color: b.isBig ? 0xff4081 : 0xff5252 }));
        hpFill.position.set(0, sz + 0.43, 0.12); hpFill.rotation.x = -Math.PI * 0.28;
        bm.userData.hpFill = hpFill; bm.add(hpBg, hpFill);
        bm.userData.lastX = b.x;
        this.scene.add(bm); this.bossMeshes.set(b.id, bm);
      }
      const isAtk = b.state === 'attack';
      const flipX = (b.x - (bm.userData.lastX ?? b.x)) < -0.01;
      bm.userData.lastX = b.x;
      const bFrame = Math.floor((state.tick + b.id * 3) / (isAtk ? 3 : 4)) % 6;
      const bSquash = (b.hitFlash > 0 ? 0.12 : 0) + Math.sin(state.tick * (isAtk ? 0.42 : 0.24)) * (isAtk ? 0.07 : 0.035);
      stepSpriteAnim(bm, bFrame, flipX, bSquash);

      bm.position.set(b.x, Math.abs(Math.sin(state.tick * (isAtk ? 0.46 : 0.24))) * (isAtk ? 0.2 : 0.09), b.z);
      bm.userData.hpFill.scale.x = Math.max(0.01, b.hp / Math.max(1, b.maxHp));
      bm.userData.telegraph.visible = b.telegraphUntil > 0 && state.tick < b.telegraphUntil;

      const frozen = state.tick < b.freezeUntil || state.tick < b.stunUntil;
      if (b.hitFlash > 0) bm.userData.sprite.material.color.setHex(0xffe0eb);
      else if (frozen) bm.userData.sprite.material.color.setHex(0x80deea);
      else if (state.tick < state.flareUntil) bm.userData.sprite.material.color.setHex(0xfff5cc);
      else bm.userData.sprite.material.color.setHex(0xffffff);
    }
    for (const [id, m] of this.bossMeshes.entries()) if (!bossIds.has(id)) { this.scene.remove(m); this.bossMeshes.delete(id); }

    // 子弹
    const projIds = new Set();
    for (const pr of state.projectiles) {
      projIds.add(pr.id);
      let pm = this.projMeshes.get(pr.id);
      if (!pm) {
        pm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 6, 8), new THREE.MeshBasicMaterial({ color: pr.color }));
        pm.rotation.x = Math.PI / 2; this.scene.add(pm); this.projMeshes.set(pr.id, pm);
      }
      pm.position.set(pr.x, 0.62, pr.z);
    }
    for (const [id, m] of this.projMeshes.entries()) if (!projIds.has(id)) { this.scene.remove(m); this.projMeshes.delete(id); }

    // 照明弹暖金光效
    const flareActive = state.tick < (state.flareUntil || 0);
    if (this.hemiLight && this.dirLight) {
      this.hemiLight.intensity = flareActive ? 1.85 : 1.38;
      this.dirLight.color.setHex(flareActive ? 0xffe49e : 0xfff7e6);
      this.dirLight.intensity = flareActive ? 1.25 : 0.88;
    }
    if (this.flareOrb) {
      this.flareOrb.visible = flareActive;
      if (flareActive) {
        this.flareOrb.position.set(this.camTarget.x, 2.8 + Math.sin(state.tick * 0.16) * 0.22, this.camTarget.z + 1.2);
      }
    }

    // 约 67° 俯视角 + 微震屏（第1排炮台、门口Boss、控制台后主角正脸全屏一目了然！）
    let tx = p.x, tz = p.z, fitW = 14.2;
    if (this.peekTarget) { tx = this.peekTarget.x; tz = this.peekTarget.z; fitW = 8.4; }
    else if (p.roomId !== null) {
      const r = state.rooms[p.roomId];
      tx = r.x + r.w / 2;
      tz = r.z + r.h / 2 + 0.62;
      fitW = 7.35;
    }
    const desiredDist = Math.max(13.5, Math.min(36, this.computeFitDistance(fitW)));
    this.camTarget.x += (tx - this.camTarget.x) * 0.16;
    this.camTarget.z += (tz - this.camTarget.z) * 0.16;
    this.camDist += (desiredDist - this.camDist) * 0.16;

    const shake = (state.screenShake || 0) > 0 ? Math.sin(state.tick * 3.7) * 0.12 : 0;
    this.camera.position.set(
      this.camTarget.x + shake,
      this.camDist * 0.92,
      this.camTarget.z + this.camDist * 0.39 + shake * 0.6
    );
    this.camera.lookAt(this.camTarget.x, 0, this.camTarget.z);
    this.renderer.render(this.scene, this.camera);
  }
}
