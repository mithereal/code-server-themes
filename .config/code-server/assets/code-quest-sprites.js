window.CodeQuestSprites = (function () {
  const SHAPES = {
    ghoul:   ['....OOOOOO......','...OHHHHHHO.....','..OHBBBBBBHO....','..OEEBBBBHBO....','...OBBBBBBO.....','.WWOBBHHHHBO....','WW.OBBBBBBBBO...','...OBBSSSSBBO...','...OBBO..OBBO...','..OSSO....OSSO..','................','................'],
    specter: ['....OOOOOO......','..OHHHHHHHHO....','.OHBBBBBBBBHO...','.OEEBBBBBBHBO...','.OBBBBBBBBBBBO..','WOBBHHHHHHBBBO..','.OBBBBBBBBBBBO..','.OBBSSSSSSBBBO..','..OBBBOOBBBBO...','...OSSO..OSSO...','................','................'],
    flyer:   ['OO..........OO..','OHHO.OOOO.OHHO..','OBBBOHHHHOBBBO..','.OOBBEEBBEEBOO..','..OBBBBBBBBO....','...OBSSSSBO.....','..OSSO..OSSO....','.OO........OO...','................','................','................','................'],
    beast:   ['.OO........OO...','OHHO.OOOO.OHHO..','OBBBOHHHHOBBBO..','.OEEBBBBBBBBBO..','OOWWWBBBBBBBBO..','..OBBHHHHHHBBO..','..OBBSSSSSSBBO..','.OBBO.OBBO.OBBO.','OSSO..OSSO..OSSO','................','................','................'],
    boss:    ['.WW..OOOO..WW...','WW.OOHHHHOO.WW..','..OHBBBBBBHO....','..OEEBBBBEEO....','.WOBBBBBBBBOW...','WWOBBHHHHBBOWW..','WWOBBSSSSBBOWW..','..OBBBBBBBBO....','..OBBBOOBBBO....','.OSSO....OSSO...','................','................']
  };

  const BASE_50 = [
    ['medusa','flyer','#22c55e',0],['ghost','specter','#38bdf8',0],['skeleton','ghoul','#e2e8f0',0],['bat','flyer','#a855f7',0],
    ['fishman','ghoul','#0ea5e9',0],['wolf','beast','#71717a',0],['zombie','ghoul','#4ade80',0],['raven','flyer','#334155',0],
    ['fleaman','beast','#ea580c',0],['axeknight','ghoul','#475569',0],['bonepillar','ghoul','#cbd5e1',0],['mummy','ghoul','#d6d3d1',0],
    ['slime','beast','#84cc16',0],['leech','beast','#991b1b',0],['werewolf','beast','#78350f',0],['harpy','flyer','#ec4899',0],
    ['gargoyle','flyer','#64748b',0],['banshee','specter','#c084fc',0],['wraith','specter','#4338ca',0],['phantom','specter','#f472b6',0],
    ['reaperling','specter','#1e1b4b',0],['vampire','ghoul','#be123c',0],['dhampir','ghoul','#881337',0],['necromancer','specter','#6b21a8',0],
    ['warlock','specter','#7e22ce',0],['witch','specter','#9333ea',0],['imp','flyer','#dc2626',0],['demon','beast','#b91c1c',0],
    ['hellhound','beast','#9a3412',0],['cerberus','beast','#7f1d1d',0],['spider','beast','#3f3f46',0],['widow','beast','#be185d',0],
    ['blob','beast','#15803d',0],['ooze','beast','#0f766e',0],['golem','ghoul','#78716c',0],['automaton','ghoul','#d97706',0],
    ['dullahan','ghoul','#312e81',0],['skull','flyer','#f8fafc',0],['poltergeist','specter','#fb7185',0],['shade','specter','#0f172a',0],
    ['swampthing','ghoul','#166534',0],['mireman','ghoul','#365314',0],['toad','beast','#65a30d',0],['serpent','beast','#059669',0],
    ['wyvern','flyer','#10b981',0],['owl','flyer','#b45309',0],['scarecrow','ghoul','#ca8a04',0],['cultist','specter','#831843',0],
    ['inquisitor','ghoul','#1d4ed8',0],['executioner','ghoul','#52525b',0],
    ['death','boss','#581c87',1],['dragon','boss','#dc2626',1],['dracula','boss','#9f1239',1],
    ['carmilla','boss','#db2777',1],['frankenstein','boss','#16a34a',1],['pazuzu','boss','#4c1d95',1]
  ];

  const CURSE_TIERS = [
    { suffix: '',       hue: 0,   eye: '#ef4444', weapon: '#f8fafc' },
    { suffix: '_night', hue: 220, eye: '#fde047', weapon: '#c084fc' },
    { suffix: '_blood', hue: -30, eye: '#ffffff', weapon: '#f43f5e' },
    { suffix: '_ashen', hue: 120, eye: '#38bdf8', weapon: '#94a3b8' },
    { suffix: '_elder', hue: 50,  eye: '#4ade80', weapon: '#facc15' }
  ];

  const shiftColor = (hex, deg, lum) => {
    const c = Phaser.Display.Color.HexStringToColor(hex);
    const hsv = Phaser.Display.Color.RGBToHSV(c.red, c.green, c.blue);
    return Phaser.Display.Color.HSVToRGB((hsv.h + deg / 360 + 1) % 1, hsv.s, Phaser.Math.Clamp(hsv.v + lum, 0.1, 1)).color;
  };

  const drawGrid = (scene, key, grid, scale, pal) => {
    if (scene.textures.exists(key)) return;
    const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
    const w = grid[0].length * scale, h = grid.length * scale;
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
      CURSE_TIERS.forEach(t => {
        const pal = {
          O: 0x070d09, H: shiftColor(baseHex, t.hue, 0.2), B: shiftColor(baseHex, t.hue, 0),
          S: shiftColor(baseHex, t.hue, -0.25), E: Phaser.Display.Color.HexStringToColor(t.eye).color,
          W: Phaser.Display.Color.HexStringToColor(t.weapon).color
        };
        drawGrid(scene, `sq_${name}${t.suffix}`, SHAPES[arch], isBoss ? 4 : 3, pal);
      });
    });

    const heroPal = { O: 0x070d09, H: 0xf59e0b, B: 0xb45309, S: 0x78350f, E: 0xfed7aa, W: 0xe2e8f0 };
    drawGrid(scene, 'hero_idle', ['....OOOOOO..........','...OHHHHHHO.........','...OEEEEBBO.........','....OBBBBO..........','...WOBBHHBO.........','..WWOBBBBBBO........','....OBBSSBBO........','....OBBOOBBO........','...OSSO..OSSO.......','....................'], 3, heroPal);
    drawGrid(scene, 'hero_whip', ['....OOOOOO..........','...OHHHHHHO.........','...OEEEEBBO.........','....OBBBBO..........','....OBBHHBOOWWWWWWWW','....OBBBBBBOOWWWWWWW','....OBBSSBBO........','....OBBOOBBO........','...OSSO..OSSO.......','....................'], 3, heroPal);
    drawGrid(scene, 'sq_dead_tree', ['.OO....OO....OO.','OSSO..OSSO..OSSO','.OSSO.OSSO.OSSO.','..OSSSSBBSSSSO..','...OSSSSSSSSO...','.....OSSSSO.....','.....OSSSSO.....','....OOSSSSOO....','...OO.OOOO.OO...'], 4, { O: 0x070d09, B: 0x57534e, S: 0x292524 });

    const pg = scene.make.graphics({ x: 0, y: 0, add: false });
    pg.fillStyle(0xffffff, 1); pg.fillRect(0, 0, 2, 10); pg.generateTexture('sq_rain', 2, 10); pg.destroy();
  }

  function spawnSwayingTrees(scene) {
    const w = scene.scale.width, h = scene.scale.height;
    return [[70, h - 40], [210, h - 40], [w - 90, h - 40], [w - 240, h - 40]].map(([x, y], i) => {
      const tree = scene.add.sprite(x, y, 'sq_dead_tree').setOrigin(0.5, 1).setDepth(3);
      scene.tweens.add({ targets: tree, angle: { from: -2, to: 2.5 }, duration: 2100 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return tree;
    });
  }

  function setNightWeather(scene, isNight = true) {
    if (scene.weatherEmitter) scene.weatherEmitter.destroy();
    scene.weatherEmitter = scene.add.particles(0, -10, 'sq_rain', {
      x: { min: 0, max: scene.scale.width }, y: 0, lifespan: 850, speedY: { min: 420, max: 560 }, speedX: -110,
      tint: isNight ? 0xf43f5e : 0x38bdf8, alpha: { start: 0.7, end: 0.1 }, quantity: isNight ? 5 : 2, frequency: 35
    }).setDepth(15);
  }

    // 5 Hero II Whips & 8 Sub-Weapons for Hero's Quest
    const WHIPS = {
      leather:     { cord: '#b45309', tip: '#78350f', len: 6 },
      thorn:       { cord: '#16a34a', tip: '#86efac', len: 7 },
      chain:       { cord: '#94a3b8', tip: '#e2e8f0', len: 8 },
      morningstar: { cord: '#cbd5e1', tip: '#facc15', len: 10 },
      flame:       { cord: '#f97316', tip: '#fde047', len: 10 }
    };

    const SQ_SUBS = {
      dagger:      ['.....OO.','OOOOOHHO','.....OO.'],
      silverknife: ['.....OO.','OOOOEEEE','.....OO.'],
      goldknife:   ['.....OO.','OOOOHHHH','.....OO.'],
      holywater:   ['..OO..','.OEEO.','.OEEO.','..OO..'],
      sacredflame: ['..WW..','.WWWW.','WWWWWW','.OOOO.'],
      diamond:     ['..EE..','.EHHHE','.EHHHE','..EE..'],
      cross:       ['..HH..','.HHHH.','..HH..','..HH..'],
      oakstake:    ['OOOOOOWW']
    };

    function generateWeapons(scene) {
      const baseHero = [
        '....OOOOOO..........','...OHHHHHHO.........','...OEEEEBBO.........','....OBBBBO..........',
        '....OBBHHBO.........','....OBBBBBBO........','....OBBSSBBO........','....OBBOOBBO........',
        '...OSSO..OSSO.......','....................'
      ];
      const heroPal = { O: 0x070d09, H: 0xf59e0b, B: 0xb45309, S: 0x78350f, E: 0xfed7aa };

      // Generate Hero extended whip frame + standalone whip icon for all 5 whips
      Object.entries(WHIPS).forEach(([name, cfg]) => {
        const pal = { ...heroPal, W: Phaser.Display.Color.HexStringToColor(cfg.cord).color, T: Phaser.Display.Color.HexStringToColor(cfg.tip).color };
        const whipStr = 'W'.repeat(cfg.len) + (name === 'morningstar' || name === 'flame' ? 'TT' : 'T');
        const grid = baseHero.map((r, idx) => {
          if (idx === 4) return r.slice(0, 12) + 'OO' + whipStr;
          if (idx === 5 && name === 'flame') return r.slice(0, 12) + 'OO' + 'T'.repeat(cfg.len);
          return r;
        });
        drawGrid(scene, `hero_whip_${name}`, grid, 3, pal);
        drawGrid(scene, `sq_wpn_${name}`, ['OO' + whipStr], 3, pal);
      });

      // Generate 8 Hero's Quest sub-weapons
      const subPal = { O: 0x78350f, H: 0xfacc15, E: 0x38bdf8, W: 0xf97316 };
      Object.entries(SQ_SUBS).forEach(([name, grid]) => drawGrid(scene, `sq_wpn_${name}`, grid, 3, subPal));
    }

    function equipWhip(scene, heroSprite, whipName = 'morningstar') {
      heroSprite.setData('equippedWhip', whipName);
      heroSprite.playWhip = () => {
        heroSprite.setTexture(`hero_whip_${whipName}`);
        scene.time.delayedCall(200, () => heroSprite.setTexture('hero_idle'));
      };
    }

  // 14 Hero's Quest Pickups, Relics & Negative Status Sprites
  const SQ_ITEMS = {
    meat:          { g: ['..OOOO..','.OHBBBO.','OHBBBBHO','OSSSSSSO','.OOOOOO.'], h:'#fca5a5', b:'#b45309', s:'#78350f' },
    garlic:        { g: ['...OO...','..OHHO..','.OHBBHO.','OHBBBBHO','.OSSSSO.'], h:'#ffffff', b:'#e2e8f0', s:'#94a3b8' },
    laurels:       { g: ['O......O','HO....OH','.HO..OH.','..OOOO..'],          h:'#86efac', b:'#22c55e', s:'#15803d' },
    heart_small:   { g: ['.OO.OO.','OHHBHHO','OBBBBBO','.OBSBO.','..OBO..'],  h:'#fda4af', b:'#f43f5e', s:'#9f1239' },
    heart_big:     { g: ['.OO.OO.','OHHBHHO','OHBBBHO','OBBBBBO','.OBSBO.','..OBO..'], h:'#fef08a', b:'#ef4444', s:'#7f1d1d' },
    rosary:        { g: ['..OOOO..','.O.HH.O.','O.HHHH.O','.O.HH.O.','...HH...'], h:'#fde047', b:'#f59e0b', s:'#b45309' },
    crystal_white: { g: ['..OO..','.OHHO.','OHBBHO','.OSSO.','..OO..'],          h:'#ffffff', b:'#cbd5e1', s:'#64748b' },
    crystal_blue:  { g: ['..OO..','.OHHO.','OHBBHO','.OSSO.','..OO..'],          h:'#bae6fd', b:'#38bdf8', s:'#0369a1' },
    crystal_red:   { g: ['..OO..','.OHHO.','OHBBHO','.OSSO.','..OO..'],          h:'#fecdd3', b:'#f43f5e', s:'#9f1239' },
    dracula_rib:   { g: ['.OOOO.','OHHHHO','O.OO.O','OHHHHO','.OOOO.'],          h:'#f8fafc', b:'#cbd5e1', s:'#475569' },
    // Negative Status Icons (Marsh Poison, Vampire Curse, Medusa Petrify, Bleed)
    status_poison: { g: ['.OOOO.','OBBBBO','OEOOEO','OBBBBO','.O.O.O'],          h:'#86efac', b:'#16a34a', s:'#14532d' },
    status_curse:  { g: ['.OOOO.','OSSSSO','OSHHSO','OSSSSO','.OOOO.'],          h:'#c084fc', b:'#581c87', s:'#1e1b4b' },
    status_petrify:{ g: ['OOOOOO','OHBBHO','OBSSBO','OSSSSO','OOOOOO'],          h:'#e2e8f0', b:'#78716c', s:'#44403c' },
    status_bleed:  { g: ['..HO..','.HBHO.','HBBBHO','.OSSO.','..OO..'],          h:'#fda4af', b:'#dc2626', s:'#7f1d1d' }
  };

  function generateItems(scene) {
    Object.entries(SQ_ITEMS).forEach(([name, cfg]) => {
      const pal = {
        O: 0x070d09,
        H: Phaser.Display.Color.HexStringToColor(cfg.h).color,
        B: Phaser.Display.Color.HexStringToColor(cfg.b).color,
        S: Phaser.Display.Color.HexStringToColor(cfg.s).color,
        E: 0xfde047
      };
      drawGrid(scene, `sq_itm_${name}`, cfg.g, 3, pal);
    });
  }

  function applyCodeEffect(scene, targetSprite, effect, state) {
    // state = { hp, maxHp, hearts, status, invincible }
    if (effect === 'meat') state.hp = Math.min(state.maxHp, state.hp + 40);
    if (effect === 'heart_small' || effect === 'heart_big') state.hearts = (state.hearts || 0) + (effect === 'heart_big' ? 5 : 1);
    if (effect === 'garlic') { state.status = null; targetSprite.clearTint(); }
    if (effect === 'laurels') {
      state.invincible = true;
      targetSprite.setTint(0xfde047);
      scene.time.delayedCall(5000, () => { state.invincible = false; targetSprite.clearTint(); });
    }

    // Negative Status Effects (Swamp Poison, Dracula Curse, Medusa Petrify, Bleed)
    if (['poison', 'curse', 'petrify', 'bleed'].includes(effect) && !state.invincible) {
      state.status = effect;
      const tints = { poison: 0x4ade80, curse: 0xa855f7, petrify: 0x94a3b8, bleed: 0xf43f5e };
      targetSprite.setTint(tints[effect]);
      if (targetSprite.statusIcon) targetSprite.statusIcon.destroy();
      targetSprite.statusIcon = scene.add.sprite(targetSprite.x, targetSprite.y - 28, `sq_itm_status_${effect}`).setDepth(20);

      scene.time.addEvent({
        delay: 1400, repeat: 4,
        callback: () => {
          if (state.status !== effect) return;
          if (effect === 'poison' || effect === 'bleed') state.hp = Math.max(1, state.hp - 6);
          if (effect === 'curse') state.hearts = Math.max(0, (state.hearts || 0) - 2);
        }
      });
    }
  }

  function startEnvironmentFX(scene) {
    const fogGfx = scene.make.graphics({ x: 0, y: 0, add: false });
    fogGfx.fillStyle(0x94a3b8, 0.16);
    fogGfx.fillEllipse(100, 22, 200, 38);
    fogGfx.generateTexture('sq_fog_bank', 200, 44);
    fogGfx.destroy();

    scene.fogBanks = [0, 1, 2].map((i) => {
      const f = scene.add.sprite(i * 320, (scene.groundY || scene.scale.height * 0.84) - 18 - (i % 2) * 16, 'sq_fog_bank').setDepth(16).setAlpha(0);
      scene.tweens.add({ targets: f, x: '-=180', duration: 5800 + i * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return f;
    });

    const triggerThunder = () => {
      if (scene.fogBanks) scene.fogBanks.forEach((f) => f.setAlpha(scene.stageName === 'outworld' || scene.isNight ? 0.8 : 0));
      if (!scene.isNight && scene.stageName !== 'castle') return;

      const flash = document.getElementById('flash-overlay');
      if (flash) { flash.style.opacity = '0.55'; setTimeout(() => { flash.style.opacity = '0'; }, 110); }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && localStorage.getItem('code_quest_muted') !== '1') {
        const ac = new AC(), buf = ac.createBuffer(1, ac.sampleRate * 0.95, ac.sampleRate), data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.38));
        const src = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = buf; flt.type = 'lowpass'; flt.frequency.value = 120; g.gain.value = 0.28;
        src.connect(flt); flt.connect(g); g.connect(ac.destination); src.start();
      }
    };

    scene.time.addEvent({ delay: 8500, loop: true, callback: () => { if (Math.random() < 0.7) triggerThunder(); } });
  }

  return {
    generateAll,
    spawnSwayingTrees,
    setNightWeather,
    generateWeapons,
    equipWhip,
    generateItems,
    applyCodeEffect,
    startEnvironmentFX
  };
})();

