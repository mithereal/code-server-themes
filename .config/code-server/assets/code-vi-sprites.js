window.CodeVISprites = (function () {
  // 16x12 Top-Down Overworld Silhouettes
  const OV_SHAPES = {
    knight:  ['....OOOOOO......','...OHHHHHHO.....','..OHBBBBBBHO....','..OBEBBBBEEO....','..OBBBBBBBBO....','.WOBBBBBBBBOW...','WWOBBSSSSBBOWW..','WWOBBBBBBBBOWW..','..OSSSSSSSSO....','..OBBO..OBBO....','..OSSO..OSSO....','................'],
    mage:    ['.....OOOO.......','....OHHHHO......','...OHBBBBHO.....','..OSSSSSSSSO....','..OBEEBBEEBO....','..OBBBBBBBBO....','.WOBBHHHHBBOW...','WWOBBBBBBBBOWW..','.WOBBSSSSBBOW...','..OSSSSSSSSO....','................','................'],
    beast:   ['.OO........OO...','OHHO.OOOO.OHHO..','OBBBOHHHHOBBBO..','.OBBBBBBBBBBO...','.OBEEBBBBEEBO...','.OBBWWWWWWBBO...','OOBBBBBBBBBBOO..','OBOBBSSSSBBOBO..','O.OBBBBBBBBO.O..','..OSSO..OSSO....','................','................'],
    crawler: ['....OOOOOO......','..OOHHHHHHOO....','.OHBBBBBBBBHO...','OHBBEEBBBBEEBO..','OBBBBBBBBBBBBO..','OBBSSSSSSSSBBO..','.OBBBBBBBBBBO...','O.OSSO..OSSO.O..','OO..........OO..','................','................','................'],
    spirit:  ['....OOOOOO......','..OHHHHHHHHO....','.OHBBBBBBBBHO...','.OBEEBBBBEEBO...','.OBBBBBBBBBBO...','WOBBHHHHHHBBOW..','.OBBBBBBBBBBO...','.OBBSSSSSSBBO...','..OBBO..OBBO....','...OO....OO.....','................','................'],
    flyer:   ['OO..........OO..','OHHO.OOOO.OHHO..','OBBBOHHHHOBBBO..','.OOBBEEBBEEBOO..','..OBBBBBBBBO....','...OBSSSSBO.....','..OSSO..OSSO....','.OO........OO...','................','................','................','................']
  };

  // 20x14 Side-View  Combat Silhouettes
  const BTL_SHAPES = {
    knight:  ['.......OOOOOO.......','......OHHHHHHO......','.....OHBBBBBBHO.....','.....OEEBBBBHBO.....','....WOBBBBBBBBO.....','...WWOBBHHHHBBO.....','..WW.OBBBBBBBBO.OOO.','.WW..OBBSSSSBBOOHWWO','WW...OSSSSSSSSOOBWWO','.....OBBBBBBBBOOBWWO','.....OBBBOOBBBO.OOO.','.....OBBO..OBBO.....','....OSSO....OSSO....','....................'],
    mage:    ['........OOOO........','......OOHHHHOO......','.....OHBBBBBBHO.....','....OSSSSSSSSSSO....','.....OEEBBBBHBO.....','....WOBBBBBBBBO.....','...WWOBBHHHHBBBO....','..WW.OBBBBBBBBBBO...','..W..OBBSSSSSSBBBO..','.....OBBBBBBBBBBBO..','.....OSSSSSSSSSSSO..','......OSSO..OSSO....','....................','....................'],
    beast:   ['....OO......OO......','...OHHO....OHHO.....','..OHBBBOOOOBBBHO....','.OEEBBBBBBBBBBHBO...','OOWWWBBBBBBBBBBBO...','OO..OBBHHHHHHBBBO...','....OBBBBBBBBBBBBO..','...OOBBSSSSSSBBBBBO.','..OSSO.OBBBBBO.OSSO.','.OSSO..OBBBBO...OSSO','.......OSSO.........','....................','....................','....................'],
    crawler: ['.......OOOOOO.......','.....OOHHHHHHOO.....','...OOHBBBBBBBBHOO...','..OEEBBBBBBBBBBHBO..','.OOWWBBBBBBBBBBBBO..','OOBBBBBHHHHHHBBBBBO.','OBBBBBBBBBBBBBBBBBO.','OBBSSSSSSSSSSSSSBBO.','.OSSO..OSSO..OSSO...','OSSO..OSSO....OSSO..','....................','....................','....................','....................'],
    spirit:  ['.......OOOOOO.......','.....OHHHHHHHHO.....','....OHBBBBBBBBHO....','....OEEBBBBBBHBO....','...WOBBBBBBBBBBBO...','..WWOBBHHHHHHBBBO...','..W.OBBBBBBBBBBBO...','....OBBSSSSSSBBBO...','.....OBBBBBBBBBO....','......OBBBBBBO......','.......OSSSBO.......','........OSSO........','....................','....................'],
    flyer:   ['..........OOOOOO....','........OOHHHHHHO...','......OOHBBBBBBHO...','....OEEBBBBBBBBBO...','...OOWWBBBBBBBBBO...','.......OBBHHHHBBO...','......OBBBBBBBBBO...','.....OBBSSSSSSBO....','......OBBBOOBBO.....','.....OSSO..OSSO.....','....................','....................','....................','....................']
  };

  // 50 Base Archetypes x 5 Elemental/Tier Modifiers = 250 Enemies (500 Textures)
  const BASE_50 = [
    ['mizzrobe','mage','#7e22ce',0],['darknut','knight','#1d4ed8',0],['rockmonster','crawler','#dc2626',0],['boblin','knight','#b45309',0],
    ['rope','crawler','#16a34a',0],['keese','flyer','#4338ca',0],['zora','mage','#0284c7',0],['tektite','crawler','#ea580c',0],
    ['armos','knight','#78716c',0],['ironknuckle','knight','#334155',0],['fostal','knight','#cbd5e1',0],['gibdo','mage','#d6d3d1',0],
    ['bubble','spirit','#ef4444',0],['ballchain','knight','#475569',0],['eyegore','beast','#15803d',0],['lynel','beast','#b91c1c',0],
    ['crow','flyer','#1e293b',0],['buzzblob','crawler','#84cc16',0],['deku','mage','#65a30d',0],['bokoblin','knight','#c2410c',0],
    ['lizalfos','beast','#059669',0],['hinox','beast','#d97706',0],['goron','beast','#a16207',0],['poe','spirit','#9333ea',0],
    ['ghini','spirit','#e2e8f0',0],['palsvoice','beast','#ec4899',0],['wallmaster','spirit','#64748b',0],['shadowlink','knight','#0f172a',0],
    ['floormaster','spirit','#4c1d95',0],['likelike','crawler','#ca8a04',0],['geldman','spirit','#eab308',0],['leevers','crawler','#10b981',0],
    ['redeads','mage','#78350f',0],['bari','spirit','#06b6d4',0],['biri','spirit','#3b82f6',0],['cucco','flyer','#f8fafc',0],
    ['chuchu','crawler','#38bdf8',0],['beamos','knight','#52525b',0],['magitek','beast','#0d9488',0],['ultros','crawler','#a855f7',0],
    ['slime','crawler','#22c55e',0],['tonberry','mage','#15803d',0],['cactuar','knight','#4ade80',0],['deadhand','spirit','#e11d48',0],
    ['bomb','spirit','#f97316',0],['malboro','crawler','#166534',0],['flan','crawler','#3b82f6',0],['phantomtrain','beast','#312e81',0],
    ['lanmola','crawler','#b45309',0],['moldorm','crawler','#dc2626',0],
    ['kefka','mage','#ec4899',1],['bannon','beast','#1e3a8a',1],['agahnim','mage','#b91c1c',1],
    ['atmaweapon','knight','#0284c7',1],['trinexx','beast','#7c3aed',1],['helmasaur','beast','#991b1b',1]
  ];
  const TIERS = [
    { suffix: '',        hueShift: 0,   eye: '#fde047', weapon: '#f8fafc' },
    { suffix: '_fire',    hueShift: -35, eye: '#ef4444', weapon: '#f97316' },
    { suffix: '_ice',     hueShift: 140, eye: '#ffffff', weapon: '#38bdf8' },
    { suffix: '_shadow',  hueShift: 210, eye: '#f43f5e', weapon: '#a855f7' },
    { suffix: '_gold',    hueShift: 45,  eye: '#38bdf8', weapon: '#facc15' }
  ];

  const shiftColor = (hex, deg, lum) => {
    const c = Phaser.Display.Color.HexStringToColor(hex);
    const hsv = Phaser.Display.Color.RGBToHSV(c.red, c.green, c.blue);
    return Phaser.Display.Color.HSVToRGB((hsv.h + deg / 360 + 1) % 1, hsv.s, Phaser.Math.Clamp(hsv.v + lum, 0.12, 1)).color;
  };

  const drawGrid = (scene, key, grid, scale, pal, shadow) => {
    if (scene.textures.exists(key)) return;
    const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = grid[0].length * scale, h = grid.length * scale;
    if (shadow) { gfx.fillStyle(0x050a07, 0.55); gfx.fillEllipse(w * 0.45, h * 0.85, w * 0.65, h * 0.22); }
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (pal[row[x]]) { gfx.fillStyle(pal[row[x]], 1); gfx.fillRect(x * scale, y * scale, scale, scale); }
      }
    });
    gfx.generateTexture(key, w, h);
    gfx.destroy();
  };

  function generateAll(scene) {
    BASE_50.forEach(([name, arch, baseHex, isBoss]) => {
      TIERS.forEach(t => {
        const pal = {
          O: 0x070d09, H: shiftColor(baseHex, t.hueShift, 0.22), B: shiftColor(baseHex, t.hueShift, 0),
          S: shiftColor(baseHex, t.hueShift, -0.25), E: Phaser.Display.Color.HexStringToColor(t.eye).color,
          W: Phaser.Display.Color.HexStringToColor(t.weapon).color
        };
        drawGrid(scene, `ov_${name}${t.suffix}`, OV_SHAPES[arch], isBoss ? 3 : 2, pal, true);
        drawGrid(scene, `btl_${name}${t.suffix}`, BTL_SHAPES[arch], isBoss ? 5 : 3, pal, false);
      });
    });

    const linkPal = { O: 0x070d09, H: 0x86efac, B: 0x22c55e, S: 0x15803d, E: 0xfde047, W: 0x38bdf8, F: 0xfed7aa };
    drawGrid(scene, 'link_ov', ['....OOOOOO......','...OHHHHHHO.....','..OHBBBBBBHO....','..OFFEFFEFFO....','..OBBBBBBBBO....','.WOBBBBBBBBOW...','WWOBBSSSSBBOWW..','..OBBBBBBBBO....','..OSSSSSSSSO....','..OFFO..OFFO....','..OSSO..OSSO....','................'], 2, linkPal, true);
    drawGrid(scene, 'link_btl_idle', ['.....OOOOOO.........','....OHHHHHHO........','...OHBBBBBBHO.......','...OFFEFFEFFO.......','....OBBBBBBO........','...WOBBHHHHBO.......','..WWOBBBBBBBBO......','.WW.OBBSSSSBBO......','....OSSSSSSSSO......','....OFFO..OFFO......','...OSSO....OSSO.....','....................'], 3, linkPal, false);
    drawGrid(scene, 'link_btl_slash', ['.....OOOOOO.........','....OHHHHHHO........','...OHBBBBBBHO.......','...OFFEFFEFFO.......','....OBBBBBBO...WWWWW','....OBBHHHHBOOOWWWWW','....OBBBBBBBBBWWWWWW','....OBBSSSSBBO.WWWWW','....OSSSSSSSSO......','....OFFO..OFFO......','...OSSO....OSSO.....','....................'], 3, linkPal, false);

    const treeGrid = ['........OOOOOOOO........','......OOHHHHHHHHOO......','....OOHHHHHHHHHHHHOO....','...OHHHHBBBBBBBBHHHHO...','..OHHHBBBBBBBBBBBBHHHO..','..OHBBBBBBBBBBBBBBBBHO..','.OHBBBBHHHHHHBBBBBBBBHO.','.OHBBBBBBBBBBBBBBBBBBHO.','.OBBBBBBBBBBBBBBBBBBBBO.','.OBBSSSSBBBBBBBBSSSSBBO.','..OSSSSSSBBBBBBSSSSSSO..','...OSSSSSSSSSSSSSSSSO...','....OOOOOOOOOOOOOOOO....','........OOWWWWOO........','........OWWWWWWO........','........OWWWWWWO........','.......OOWWWWWWO........','......OO.OOOOOO.OO......'];
    drawGrid(scene, 'tree_light', treeGrid, 3, { O: 0x070d09, H: 0x4ade80, B: 0x16a34a, S: 0x14532d, W: 0x78350f }, true);
    drawGrid(scene, 'tree_dark',  treeGrid, 3, { O: 0x070d09, H: 0xc084fc, B: 0x7e22ce, S: 0x3b0764, W: 0x3f3f46 }, true);

    const pg = scene.make.graphics({ x: 0, y: 0, add: false });
    pg.fillStyle(0xffffff, 1); pg.fillRect(0, 0, 3, 8); pg.generateTexture('weather_drop', 3, 8); pg.destroy();
  }

  function spawnSwayingTrees(scene, isDark = false) {
    const tex = isDark ? 'tree_dark' : 'tree_light', w = scene.scale.width, h = scene.scale.height;
    return [[55,115],[125,90],[w-65,115],[w-135,90],[50,h-120],[115,h-95],[w-60,h-115],[w-130,h-90]].map(([x, y], i) => {
      const tree = scene.add.sprite(x, y, tex).setOrigin(0.5, 1).setDepth(5);
      scene.tweens.add({ targets: tree, angle: { from: -2.5, to: 3.5 }, scaleX: { from: 0.98, to: 1.02 }, duration: 1800 + i * 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return tree;
    });
  }

  function setZoneWeather(scene, zone) {
    if (scene.weatherEmitter) scene.weatherEmitter.destroy();
    const isStorm = zone === 'castle' || zone === 'dark';
    scene.weatherEmitter = scene.add.particles(0, -10, 'weather_drop', {
      x: { min: 0, max: scene.scale.width }, y: 0, lifespan: isStorm ? 900 : 3200,
      speedY: isStorm ? { min: 380, max: 520 } : { min: 45, max: 95 }, speedX: isStorm ? -90 : { min: -35, max: 35 },
      scaleY: isStorm ? 1.4 : 0.6, scaleX: isStorm ? 0.6 : 1.3,
      tint: isStorm ? 0x38bdf8 : (zone === 'outworld' ? 0xf59e0b : 0xfde047),
      alpha: { start: 0.75, end: 0.1 }, quantity: isStorm ? 4 : 1, frequency: isStorm ? 40 : 180
    }).setDepth(15);
  }

  // 8   Swords & 6 Sub-Weapons for Code x VI
  const SWORDS = {
    fighter:   { blade: '#cbd5e1', hilt: '#b45309', len: 5 },
    master:    { blade: '#38bdf8', hilt: '#7e22ce', len: 6 },
    tempered:  { blade: '#f97316', hilt: '#dc2626', len: 6 },
    golden:    { blade: '#facc15', hilt: '#ef4444', len: 7 },
    excalibur: { blade: '#fef08a', hilt: '#2563eb', len: 7 },
    ragnarok:  { blade: '#a855f7', hilt: '#facc15', len: 7 },
    masamune:  { blade: '#e2e8f0', hilt: '#1e1b4b', len: 8 },
    ultima:    { blade: '#67e8f9', hilt: '#f43f5e', len: 8 }
  };

  const SUB_WEAPONS = {
    boomerang: ['..OOOO..','.OHHHHO.','OHO..OHO','OO....OO'],
    arrow:     ['.....OO.','OOOOOHHO','.....OO.'],
    bomb:      ['...WW...','..OOOO..','.OHBBBO.','.OBSSBO.','..OOOO..'],
    firerod:   ['.WW.....','WOOW....','.OO.OOOO','....OBBO'],
    icerod:    ['.EE.....','EOOE....','.OO.OOOO','....OBBO'],
    hookshot:  ['..OOO...','OOHHHOOO','..OOO...']
  };

  function generateWeapons(scene) {
    const baseLink = [
      '.....OOOOOO.........','....OHHHHHHO........','...OHBBBBBBHO.......','...OFFEFFEFFO.......',
      '....OBBBBBBO........','....OBBHHHHBO.......','....OBBBBBBBB.......','....OBBSSSSBBO......',
      '....OSSSSSSSSO......','....OFFO..OFFO......','...OSSO....OSSO.....','....................'
    ];
    const linkPal = { O: 0x070d09, H: 0x86efac, B: 0x22c55e, S: 0x15803d, E: 0xfde047, F: 0xfed7aa };

    // Generate Link battle-slash frame + standalone icon for all 8 swords
    Object.entries(SWORDS).forEach(([name, cfg]) => {
      const pal = { ...linkPal, W: Phaser.Display.Color.HexStringToColor(cfg.blade).color, U: Phaser.Display.Color.HexStringToColor(cfg.hilt).color };
      const bladeStr = 'W'.repeat(cfg.len);
      const grid = baseLink.map((r, idx) => {
        if (idx === 5) return r.slice(0, 12) + 'U' + bladeStr;
        if (idx === 6) return r.slice(0, 11) + 'UU' + bladeStr + 'W';
        if (idx === 7) return r.slice(0, 12) + 'U' + bladeStr;
        return r;
      });
      drawGrid(scene, `link_slash_${name}`, grid, 3, pal, false);
      drawGrid(scene, `wpn_${name}`, ['UU' + bladeStr + 'W'], 3, pal, false);
    });

    // Generate 6 sub-weapon projectiles
    const subPal = { O: 0x070d09, H: 0xfde047, B: 0x475569, S: 0x1e293b, W: 0xf97316, E: 0x38bdf8 };
    Object.entries(SUB_WEAPONS).forEach(([name, grid]) => drawGrid(scene, `wpn_${name}`, grid, 3, subPal, false));
  }

  function equipWeapon(scene, linkSprite, swordName = 'master') {
    linkSprite.setData('equippedSword', swordName);
    linkSprite.playSlash = () => {
      linkSprite.setTexture(`link_slash_${swordName}`);
      scene.time.delayedCall(220, () => linkSprite.setTexture('link_btl_idle'));
    };
  }
  // 12 Code x VI Potions, Pickups & Negative Status Sprites
  const WORLD_ITEMS = {
    potion_red:   { g: ['..OO..','.OHHO.','OOBBOO','OBSSBO','OSSSSO','.OOOO.'], h:'#fca5a5', b:'#ef4444', s:'#991b1b' },
    potion_green: { g: ['..OO..','.OHHO.','OOBBOO','OBSSBO','OSSSSO','.OOOO.'], h:'#86efac', b:'#22c55e', s:'#166534' },
    potion_blue:  { g: ['..OO..','.OHHO.','OOBBOO','OBSSBO','OSSSSO','.OOOO.'], h:'#93c5fd', b:'#3b82f6', s:'#1e3a8a' },
    elixir:       { g: ['.OOOO.','OOHHOO','OBBBBO','OBSSBO','OSSSSO','.OOOO.'], h:'#fef08a', b:'#f59e0b', s:'#b45309' },
    antidote:     { g: ['..OO..','.OHHO.','OOBBOO','OBSSBO','.OOOO.'],          h:'#e9d5ff', b:'#a855f7', s:'#581c87' },
    heart:        { g: ['.OO.OO.','OHHBHHO','OBBBBBO','.OBSBO.','..OBO..','...O...'], h:'#fda4af', b:'#f43f5e', s:'#881337' },
    rupee:        { g: ['..OO..','.OHBO.','OHBBBO','OBSSBO','.OBSO.','..OO..'], h:'#bbf7d0', b:'#4ade80', s:'#15803d' },
    fairy:        { g: ['O....O','HOOHHO','HBBBBH','.OBBO.'],                   h:'#ffffff', b:'#f472b6', s:'#db2777' },
    // Negative Status Effect Icons (float above Link/Enemies)
    status_poison:{ g: ['.OOOO.','OBBBBO','OEOOEO','OBBBBO','.O.O.O'],          h:'#d8b4fe', b:'#9333ea', s:'#3b0764' },
    status_burn:  { g: ['..HO..','.HBHO.','HBBBHO','OBSSBO','.OOOO.'],          h:'#fef08a', b:'#f97316', s:'#b91c1c' },
    status_freeze:{ g: ['O.OO.O','.OHHO.','OHBBHO','.OHHO.','O.OO.O'],          h:'#ffffff', b:'#38bdf8', s:'#0369a1' },
    status_curse: { g: ['.OOOO.','OSSSSO','OSHHSO','OSSSSO','.OOOO.'],          h:'#f43f5e', b:'#334155', s:'#090d0a' }
  };

  function generateItems(scene) {
    Object.entries(WORLD_ITEMS).forEach(([name, cfg]) => {
      const pal = {
        O: 0x070d09,
        H: Phaser.Display.Color.HexStringToColor(cfg.h).color,
        B: Phaser.Display.Color.HexStringToColor(cfg.b).color,
        S: Phaser.Display.Color.HexStringToColor(cfg.s).color,
        E: 0xfde047
      };
      drawGrid(scene, `itm_${name}`, cfg.g, 3, pal, false);
    });
  }

  function applyCodeEffect(scene, targetSprite, effect, state) {
    // state = { hp, maxHp, mp, maxMp, rupees, status }
    if (effect === 'potion_red' || effect === 'heart') state.hp = Math.min(state.maxHp, state.hp + (effect === 'heart' ? 20 : 60));
    if (effect === 'potion_green') state.mp = Math.min(state.maxMp, state.mp + 20);
    if (effect === 'potion_blue' || effect === 'elixir') { state.hp = state.maxHp; state.mp = state.maxMp; state.status = null; }
    if (effect === 'antidote' || effect === 'fairy') { state.status = null; targetSprite.clearTint(); }
    if (effect === 'rupee') state.rupees = (state.rupees || 0) + 5;

    // Negative Status Effects (Poison DoT, Burn DoT, Freeze Slow, Curse MP Drain)
    if (['poison', 'burn', 'freeze', 'curse'].includes(effect)) {
      state.status = effect;
      const tints = { poison: 0xc084fc, burn: 0xf97316, freeze: 0x38bdf8, curse: 0x64748b };
      targetSprite.setTint(tints[effect]);
      if (targetSprite.statusIcon) targetSprite.statusIcon.destroy();
      targetSprite.statusIcon = scene.add.sprite(targetSprite.x, targetSprite.y - 26, `itm_status_${effect}`).setDepth(20);

      scene.time.addEvent({
        delay: 1500, repeat: 4,
        callback: () => {
          if (state.status !== effect) return;
          if (effect === 'poison' || effect === 'burn') state.hp = Math.max(1, state.hp - (effect === 'burn' ? 8 : 5));
          if (effect === 'curse') state.mp = Math.max(0, state.mp - 4);
          updateCodeHUD(state);
        }
      });
    }
    updateCodeHUD(state);
  }

  function updateCodeHUD(state) {
    const heartsEl = document.getElementById('hud-hearts');
    const mpEl = document.getElementById('hud-mp');
    const rupEl = document.getElementById('hud-rupees');
    if (heartsEl) {
      const filled = Math.ceil((state.hp / state.maxHp) * 6);
      heartsEl.textContent = '♥'.repeat(Math.max(0, filled)) + '♡'.repeat(Math.max(0, 6 - filled));
    }
    if (mpEl) mpEl.textContent = `MP ${state.mp}/${state.maxMp}`;
    if (rupEl) rupEl.textContent = `◆ ${String(state.rupees || 0).padStart(3, '0')}`;
  }

  function startEnvironmentFX(scene) {
    const fogGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    fogGfx.fillStyle(0xdbeafe, 0.14);
    fogGfx.fillEllipse(90, 24, 180, 42);
    fogGfx.generateTexture('vi_fog_bank', 180, 48);
    fogGfx.destroy();

    scene.fogBanks = [0, 1, 2].map((i) => {
      const f = scene.add.sprite(i * 340, scene.scale.height * 0.72 + (i % 2) * 35, 'vi_fog_bank').setDepth(13).setAlpha(0);
      scene.tweens.add({ targets: f, x: '+=160', duration: 6500 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return f;
    });

    const triggerThunder = () => {
      const isStorm = scene.isDarkWorld || scene.currentZone === 'castle';
      if (scene.fogBanks) scene.fogBanks.forEach((f) => f.setAlpha(scene.currentZone === 'outworld' || scene.isDarkWorld ? 0.75 : 0));
      if (!isStorm || scene.inBattle) return;

      scene.cameras.main.flash(140, 220, 240, 255);
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && localStorage.getItem('code_quest_snes_muted') !== '1') {
        const ac = new AC(), buf = ac.createBuffer(1, ac.sampleRate * 0.9, ac.sampleRate), data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.35));
        const src = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = buf; flt.type = 'lowpass'; flt.frequency.value = 135; g.gain.value = 0.25;
        src.connect(flt); flt.connect(g); g.connect(ac.destination); src.start();
      }
    };

    scene.time.addEvent({ delay: 9500, loop: true, callback: () => { if (Math.random() < 0.65) triggerThunder(); } });
  }

  return {
    generateAll,
    spawnSwayingTrees,
    setZoneWeather,
    generateWeapons,
    equipWeapon,
    generateItems,
    applyCodeEffect,
    startEnvironmentFX
  };
})();

