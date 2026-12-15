/* 우리들의 엔딩크레딧 — 공통 코드 (캐릭터, 교실, 자리, 목소리, 저장소 연결) */
(function () {
  'use strict';
  const EC = (window.EC = {});

  /* ---------- 작은 도구 ---------- */
  EC.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  EC.$ = (sel, root) => (root || document).querySelector(sel);
  EC.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  EC.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  EC.shade = shade;

  /* ---------- 캐릭터 ---------- */
  const SKIN = ['#FFE3CC', '#F8D0AC', '#EDB98E', '#D69C70', '#B47A52', '#87583A'];
  const HAIRC = ['#2B2421', '#4E3627', '#7B4F2C', '#C08A42', '#EAC86A', '#A8A8B0', '#E3708A', '#5A7FE0', '#59B37A'];
  const TOPC = ['#F25C54', '#F7A541', '#F6D55C', '#6CC56A', '#3EB5C4', '#4F7BE8', '#9C6ADE', '#F28DB2', '#FFFFFF', '#3B3F4A'];
  const PANTC = ['#2F3A56', '#4F6FA8', '#707070', '#A0764E', '#2A2A2A', '#7FA36B', '#C76B8A'];
  const OPT = {
    skin: SKIN.map((c, i) => ({ v: i, color: c })),
    hairColor: HAIRC.map((c, i) => ({ v: i, color: c })),
    topColor: TOPC.map((c, i) => ({ v: i, color: c })),
    pants: PANTC.map((c, i) => ({ v: i, color: c })),
    hair: [
      { v: 'short', label: '짧은 머리' }, { v: 'side', label: '옆가르마' }, { v: 'buzz', label: '스포츠' },
      { v: 'spiky', label: '삐죽삐죽' }, { v: 'curly', label: '뽀글뽀글' }, { v: 'bob', label: '단발' },
      { v: 'long', label: '긴 머리' }, { v: 'pony', label: '묶은 머리' }, { v: 'pigtails', label: '양갈래' },
      { v: 'bun', label: '똥머리' }, { v: 'braid', label: '땋은 머리' }, { v: 'bowlcut', label: '바가지' }
    ],
    eyes: [
      { v: 'dot', label: '동글' }, { v: 'shine', label: '반짝' }, { v: 'happy', label: '웃는 눈' },
      { v: 'wink', label: '윙크' }, { v: 'sleepy', label: '졸린 눈' }, { v: 'star', label: '별 눈' },
      { v: 'heart', label: '하트 눈' }, { v: 'big', label: '깜짝 눈' }
    ],
    mouth: [
      { v: 'smile', label: '미소' }, { v: 'grin', label: '활짝' }, { v: 'o', label: '오!' },
      { v: 'cat', label: '고양이' }, { v: 'tongue', label: '메롱' }, { v: 'teeth', label: '이 보이게' }
    ],
    top: [
      { v: 'tee', label: '반팔' }, { v: 'long', label: '긴팔' }, { v: 'stripe', label: '줄무늬' },
      { v: 'hoodie', label: '후드티' }, { v: 'collar', label: '셔츠' }, { v: 'pe', label: '체육복' },
      { v: 'soccer', label: '축구복' }, { v: 'dress', label: '원피스' }, { v: 'hanbok', label: '한복' }
    ],
    acc: [
      { v: 'none', label: '없음' }, { v: 'glasses', label: '안경' }, { v: 'sunglasses', label: '선글라스' },
      { v: 'cap', label: '모자' }, { v: 'ribbon', label: '리본' }, { v: 'headband', label: '머리띠' },
      { v: 'crown', label: '왕관' }, { v: 'headphones', label: '헤드폰' }, { v: 'flower', label: '꽃핀' },
      { v: 'catears', label: '고양이 귀' }, { v: 'bunny', label: '토끼 귀' }, { v: 'bandaid', label: '반창고' }
    ],
    blush: [{ v: true, label: '볼터치 있음' }, { v: false, label: '없음' }],
    style: [{ v: 'basic', label: '귀여운 그림체' }, { v: 'water', label: '수채화 동화' }, { v: 'anime', label: '애니메이션' }],
    act: [
      { v: 'wave', label: '👋 손 흔들기' }, { v: 'v', label: '✌️ 브이' },
      { v: 'jump', label: '🦘 점프' }, { v: 'heart', label: '💖 하트' }
    ]
  };
  EC.CHAR_OPTIONS = OPT;
  EC.DEFAULT_CHAR = { skin: 1, hair: 'short', hairColor: 0, eyes: 'dot', mouth: 'smile', blush: true, top: 'tee', topColor: 5, pants: 0, acc: 'none', act: 'wave', style: 'basic' };
  EC.randomChar = function () {
    const pick = (a) => a[Math.floor(Math.random() * a.length)].v;
    return {
      skin: pick(OPT.skin.slice(0, 4)), hair: pick(OPT.hair), hairColor: pick(OPT.hairColor.slice(0, 5)),
      eyes: pick(OPT.eyes), mouth: pick(OPT.mouth), blush: Math.random() < 0.7, top: pick(OPT.top),
      topColor: pick(OPT.topColor), pants: pick(OPT.pants), acc: Math.random() < 0.45 ? 'none' : pick(OPT.acc),
      act: pick(OPT.act), style: pick(OPT.style)
    };
  };
  function norm(c) {
    const d = EC.DEFAULT_CHAR, o = Object.assign({}, d, c || {});
    const ok = (k) => OPT[k].some((x) => x.v === o[k]);
    Object.keys(d).forEach((k) => { if (!ok(k)) o[k] = d[k]; });
    return o;
  }
  EC.normChar = norm;

  const LINE = '#3a2a24';
  const OUT = `stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

  const P = {
    cap: 'M53,92 C46,52 64,28 100,28 C136,28 154,52 147,92 C143,80 141,70 134,62 C120,70 104,66 96,60 C88,68 72,70 64,64 C59,72 56,82 53,92 Z',
    side: 'M53,94 C44,50 66,26 102,27 C138,28 156,52 147,94 C144,78 140,66 130,56 C112,66 84,68 66,58 C60,68 56,80 53,94 Z',
    bowl: 'M52,96 C40,8 160,8 148,96 C146,82 145,72 142,64 L58,64 C55,72 54,82 52,96 Z',
    buzz: 'M56,78 C54,44 78,30 100,30 C122,30 146,44 144,78 C138,62 122,52 100,52 C78,52 62,62 56,78 Z',
    spiky: 'M53,90 L48,58 L60,50 L56,30 L76,38 L84,16 L100,32 L116,14 L124,36 L144,28 L140,50 L152,58 L147,90 C142,74 132,62 100,60 C70,62 58,74 53,90 Z',
    longBack: 'M50,80 C40,8 160,8 150,80 L160,172 C146,182 126,180 120,170 L80,170 C74,180 54,182 40,172 Z',
    bobBack: 'M48,82 C38,10 162,10 152,82 L156,130 C144,138 128,136 124,128 L76,128 C72,136 56,138 44,130 Z',
    backCover: 'M52,90 C44,10 156,10 148,90 C148,108 132,120 100,120 C68,120 52,108 52,90 Z',
    spikesTop: 'M60,50 L56,30 L76,38 L84,16 L100,32 L116,14 L124,36 L144,28 L140,50 Z',
    ponyTail: 'M136,58 C178,58 184,112 166,152 C160,130 150,112 140,98 Z',
    ponyBack: 'M90,66 C78,108 88,150 100,162 C112,150 122,108 110,66 Z',
    tailL: 'M60,70 C24,76 20,124 36,152 C42,128 52,110 64,100 Z',
    tailR: 'M140,70 C176,76 180,124 164,152 C158,128 148,110 136,100 Z'
  };
  function curlyCircles(full) {
    let s = '';
    const n = full ? 16 : 11;
    for (let i = 0; i < n; i++) {
      const a = full ? Math.PI * (0.85 + (1.3 * i) / (n - 1)) : Math.PI * (1 + i / (n - 1));
      const x = 100 + 47 * Math.cos(a), y = 74 + 46 * Math.sin(a);
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14"/>`;
    }
    return s;
  }
  function hairParts(c) {
    const hc = HAIRC[c.hairColor], g = `fill="${hc}" ${OUT}`;
    const r = { back: '', front: '', backView: '' };
    if (c._noHair) return r;
    const cover = `<path d="${P.backCover}" ${g}/>`;
    switch (c.hair) {
      case 'short': r.front = `<path d="${P.cap}" ${g}/>`; r.backView = cover; break;
      case 'side': r.front = `<path d="${P.side}" ${g}/><path d="M104,30 C98,40 92,48 84,56" fill="none" stroke="${shade(hc, -0.35)}" stroke-width="2.5"/>`; r.backView = cover; break;
      case 'buzz': r.front = `<path d="${P.buzz}" ${g}/>`; r.backView = `<path d="M54,84 C46,20 154,20 146,84 C146,100 132,110 100,110 C68,110 54,100 54,84 Z" ${g}/>`; break;
      case 'spiky': r.front = `<path d="${P.spiky}" ${g}/>`; r.backView = `<path d="${P.spikesTop}" ${g}/>` + cover; break;
      case 'curly': r.front = `<g ${g}>${curlyCircles(false)}</g><path d="${P.cap}" fill="${hc}"/>`; r.backView = `<g ${g}>${curlyCircles(true)}</g>` + `<path d="${P.backCover}" fill="${hc}"/>`; break;
      case 'bob': r.back = `<path d="${P.bobBack}" ${g}/>`; r.front = `<path d="${P.bowl}" ${g}/>`; r.backView = `<path d="${P.bobBack}" ${g}/>`; break;
      case 'long': r.back = `<path d="${P.longBack}" ${g}/>`; r.front = `<path d="${P.side}" ${g}/>`; r.backView = `<path d="${P.longBack}" ${g}/>`; break;
      case 'pony': r.back = `<path d="${P.ponyTail}" ${g}/>`; r.front = `<path d="${P.side}" ${g}/><circle cx="140" cy="62" r="6" fill="#FF6FA5" ${OUT}/>`;
        r.backView = cover + `<path d="${P.ponyBack}" ${g}/><circle cx="100" cy="68" r="7" fill="#FF6FA5" ${OUT}/>`; break;
      case 'pigtails': r.back = `<path d="${P.tailL}" ${g}/><path d="${P.tailR}" ${g}/>`;
        r.front = `<path d="${P.bowl}" ${g}/><circle cx="60" cy="72" r="6" fill="#FF6FA5" ${OUT}/><circle cx="140" cy="72" r="6" fill="#FF6FA5" ${OUT}/>`;
        r.backView = cover + `<path d="${P.tailL}" ${g}/><path d="${P.tailR}" ${g}/><circle cx="60" cy="72" r="6" fill="#FF6FA5" ${OUT}/><circle cx="140" cy="72" r="6" fill="#FF6FA5" ${OUT}/>`; break;
      case 'bun': r.back = `<circle cx="100" cy="28" r="20" ${g}/>`; r.front = `<path d="${P.side}" ${g}/>`;
        r.backView = cover + `<circle cx="100" cy="30" r="20" ${g}/>`; break;
      case 'braid': {
        const br = (x, y0) => [0, 1, 2, 3].map((i) => `<ellipse cx="${x + (i % 2 ? 2 : -2)}" cy="${y0 + i * 14}" rx="9" ry="8" ${g}/>`).join('') + `<circle cx="${x}" cy="${y0 + 52}" r="5" fill="#FF6FA5" ${OUT}/>`;
        r.front = `<path d="${P.side}" ${g}/>` + br(50, 102) + br(150, 102);
        r.backView = cover + br(70, 112) + br(130, 112); break;
      }
      case 'bowlcut': r.front = `<path d="${P.bowl}" ${g}/><path d="M66,64 L134,64" stroke="${shade(hc, -0.35)}" stroke-width="2"/>`; r.backView = cover; break;
    }
    return r;
  }
  function eyesSVG(c) {
    const D = LINE;
    if (c.style === 'water' && ['dot', 'shine', 'big'].includes(c.eyes)) {
      const big = c.eyes !== 'dot';
      return [82, 118].map((x) => `<ellipse cx="${x}" cy="87" rx="${big ? 5.6 : 4.6}" ry="${big ? 7.2 : 6.2}" fill="#3b2a26"/><circle cx="${x + 1.6}" cy="84.5" r="${big ? 2.3 : 1.8}" fill="#fff" opacity=".9"/>` +
        (big ? `<circle cx="${x - 1.8}" cy="90" r="1.1" fill="#fff" opacity=".8"/>` : '')).join('');
    }
    if (c.style === 'anime' && ['dot', 'shine', 'big'].includes(c.eyes)) {
      return [82, 118].map((x, i) => `<ellipse cx="${x}" cy="88" rx="7.2" ry="9.4" fill="#fff"/><ellipse cx="${x}" cy="89" rx="6" ry="8.6" fill="#5b3a2e"/>` +
        `<ellipse cx="${x}" cy="93" rx="4.6" ry="4" fill="#c98f55" opacity=".85"/><ellipse cx="${x}" cy="90" rx="2.8" ry="4" fill="#1e1420"/>` +
        `<ellipse cx="${x + (i ? -2.4 : 2.4)}" cy="84.5" rx="2.6" ry="3.2" fill="#fff"/><circle cx="${x + (i ? 2.2 : -2.2)}" cy="93" r="1.3" fill="#fff"/>` +
        `<path d="M${x - 9},82 Q${x},74 ${x + 9},81" fill="none" stroke="#2a1c1e" stroke-width="3.2" stroke-linecap="round"/>`).join('');
    }
    const dot = (x) => `<circle cx="${x}" cy="86" r="5.5" fill="${D}"/>`;
    const happy = (x) => `<path d="M${x - 8},89 Q${x},78 ${x + 8},89" fill="none" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/>`;
    const star = (x) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 3.5 : 8.5; p += `${(x + rr * Math.cos(a)).toFixed(1)},${(86 + rr * Math.sin(a)).toFixed(1)} `; } return `<polygon points="${p}" fill="#F6C343" stroke="${D}" stroke-width="1.5"/>`; };
    switch (c.eyes) {
      case 'shine': return [82, 118].map((x) => `<circle cx="${x}" cy="86" r="8" fill="${D}"/><circle cx="${x + 2.5}" cy="83" r="3" fill="#fff"/><circle cx="${x - 2.5}" cy="89" r="1.4" fill="#fff"/>`).join('');
      case 'happy': return happy(82) + happy(118);
      case 'wink': return dot(82) + happy(118);
      case 'sleepy': return [82, 118].map((x) => `<path d="M${x - 8},85 Q${x},92 ${x + 8},85" fill="none" stroke="${D}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
      case 'star': return star(82) + star(118);
      case 'heart': return [82, 118].map((x) => `<path transform="translate(${x},87)" d="M0,8 C-15,-2 -10,-15 0,-7 C10,-15 15,-2 0,8 Z" fill="#E5484D" stroke="${D}" stroke-width="1.5"/>`).join('');
      case 'big': return [82, 118].map((x) => `<circle cx="${x}" cy="85" r="10" fill="#fff" stroke="${D}" stroke-width="2.5"/><circle cx="${x}" cy="86" r="4.5" fill="${D}"/>`).join('');
      default: return dot(82) + dot(118);
    }
  }
  function mouthSVG(c) {
    const D = LINE;
    switch (c.mouth) {
      case 'grin': return `<path d="M87,100 Q100,120 113,100 Z" fill="#7A2E2E" stroke="${D}" stroke-width="2.5" stroke-linejoin="round"/><path d="M93,108 Q100,114 107,108 Q100,104 93,108Z" fill="#F07C8C"/>`;
      case 'o': return `<ellipse cx="100" cy="106" rx="6" ry="7" fill="#7A2E2E" stroke="${D}" stroke-width="2.5"/>`;
      case 'cat': return `<path d="M88,101 Q94,109 100,102 Q106,109 112,101" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`;
      case 'tongue': return `<path d="M96,105 Q100,118 106,106 Z" fill="#F07C8C" stroke="${D}" stroke-width="2"/><path d="M89,102 Q100,110 111,102" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`;
      case 'teeth': return `<path d="M86,100 Q100,118 114,100 Z" fill="#fff" stroke="${D}" stroke-width="2.5" stroke-linejoin="round"/><path d="M88,103 L112,103 M100,101 L100,110" stroke="${D}" stroke-width="1.5"/>`;
      default: return `<path d="M89,101 Q100,112 111,101" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`;
    }
  }
  function accSVG(c, view) {
    const back = view === 'back';
    const capC = shade(TOPC[c.topColor] === '#FFFFFF' ? '#4F7BE8' : TOPC[c.topColor], -0.05);
    switch (c.acc) {
      case 'glasses': return back ? '' : `<g fill="rgba(255,255,255,.18)" stroke="#2b2b2b" stroke-width="3"><circle cx="82" cy="86" r="12"/><circle cx="118" cy="86" r="12"/></g><path d="M94,85 L106,85 M70,84 L56,80 M130,84 L144,80" stroke="#2b2b2b" stroke-width="3"/>`;
      case 'sunglasses': return back ? `<path d="M52,82 L148,82" stroke="#222" stroke-width="3"/>` : `<g fill="#1d1d24" stroke="#111" stroke-width="2.5"><rect x="68" y="77" width="28" height="18" rx="7"/><rect x="104" y="77" width="28" height="18" rx="7"/></g><path d="M96,83 L104,83 M68,82 L55,80 M132,82 L145,80" stroke="#111" stroke-width="3"/><path d="M74,82 L80,80" stroke="#fff" stroke-width="2" opacity=".6"/>`;
      case 'cap': return back
        ? `<path d="M50,68 C50,14 150,14 150,68 Z" fill="${capC}" ${OUT}/><path d="M86,62 L114,62" stroke="#fff" stroke-width="4"/>`
        : `<path d="M50,64 C50,14 150,14 150,64 Z" fill="${capC}" ${OUT}/><path d="M46,64 L154,64 L158,74 C120,70 80,70 42,74 Z" fill="${shade(capC, -0.2)}" ${OUT}/><circle cx="100" cy="22" r="4" fill="${shade(capC, -0.25)}"/>`;
      case 'ribbon': return `<g transform="translate(${back ? 120 : 130},38) rotate(-15)"><path d="M0,0 L-20,-12 L-20,12 Z M0,0 L20,-12 L20,12 Z" fill="#FF5C93" ${OUT}/><circle cx="0" cy="0" r="6" fill="#FF8DB3" ${OUT}/></g>`;
      case 'headband': return `<path d="M54,${back ? 70 : 64} C60,22 140,22 146,${back ? 70 : 64}" fill="none" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M54,${back ? 70 : 64} C60,22 140,22 146,${back ? 70 : 64}" fill="none" stroke="#FF6FA5" stroke-width="7" stroke-linecap="round"/>`;
      case 'crown': return `<path d="M72,36 L78,8 L91,24 L100,2 L109,24 L122,8 L128,36 Z" fill="#F6C343" ${OUT}/><circle cx="100" cy="28" r="4" fill="#E5484D"/>`;
      case 'headphones': return `<path d="M50,86 C42,6 158,6 150,86" fill="none" stroke="${LINE}" stroke-width="11"/><path d="M50,86 C42,6 158,6 150,86" fill="none" stroke="#5B5F6B" stroke-width="6"/><rect x="38" y="70" width="20" height="32" rx="9" fill="#E5484D" ${OUT}/><rect x="142" y="70" width="20" height="32" rx="9" fill="#E5484D" ${OUT}/>`;
      case 'flower': { let s = `<g transform="translate(${back ? 66 : 136},46)">`; for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; s += `<circle cx="${(8 * Math.cos(a)).toFixed(1)}" cy="${(8 * Math.sin(a)).toFixed(1)}" r="6.5" fill="#FFD1E0" stroke="${LINE}" stroke-width="2"/>`; } return s + `<circle r="5" fill="#F6C343" stroke="${LINE}" stroke-width="2"/></g>`; }
      case 'catears': { const hc = HAIRC[c.hairColor];
        return `<path d="M58,54 L62,14 L90,34 Z" fill="${hc}" ${OUT}/><path d="M66,44 L67,26 L81,36 Z" fill="#FFB3C7"/>` +
          `<path d="M142,54 L138,14 L110,34 Z" fill="${hc}" ${OUT}/><path d="M134,44 L133,26 L119,36 Z" fill="#FFB3C7"/>`; }
      case 'bunny': return [[80, -12], [120, 12]].map(([x, r]) => `<g transform="rotate(${r} ${x} 34)"><ellipse cx="${x}" cy="14" rx="10" ry="21" fill="#fff" ${OUT}/><ellipse cx="${x}" cy="16" rx="4.5" ry="14" fill="#FFB3C7"/></g>`).join('');
      case 'bandaid': return back ? '' : `<g transform="rotate(-25 128 99)"><rect x="115" y="94" width="26" height="11" rx="5.5" fill="#F3C9A0" stroke="${LINE}" stroke-width="2"/><rect x="124" y="95.5" width="8" height="8" rx="1.5" fill="#E2AE85"/></g>`;
      default: return '';
    }
  }
  /* TV에 나올 때 동작: 팔을 어깨(왼 50,140 / 오른 150,140)를 중심으로 돌려요. [고정 각도, 움직임(값들), 걸리는 시간] */
  const ARM_POSE = {
    wave: { R: [-150, '-135;-170;-135', 0.8] },
    v: { R: [-160, '-156;-166;-156', 1.2] },
    jump: { R: [-150, null], L: [150, null] },
    heart: { R: [-40, '-34;-52;-34', 1], L: [40, '34;52;34', 1] }
  };
  function armWrap(inner, side, act) {
    const p = act && ARM_POSE[act] && ARM_POSE[act][side];
    if (!p) return `<g>${inner}</g>`;
    const cx = side === 'R' ? 150 : 50;
    const anim = p[1] ? `<animateTransform attributeName="transform" type="rotate" values="${p[1].split(';').map((a) => `${a} ${cx} 140`).join(';')}" dur="${p[2]}s" repeatCount="indefinite"/>` : '';
    return `<g transform="rotate(${p[0]} ${cx} 140)">${inner}${anim}</g>`;
  }
  function bodySVG(c, view, act) {
    const sk = SKIN[c.skin], tc = c._tc || TOPC[c.topColor], pc = c._pc || PANTC[c.pants];
    const back = view === 'back';
    const sleeveFull = ['long', 'hoodie', 'collar', 'pe', 'hanbok'].includes(c.top);
    const light = tc === '#FFFFFF' || tc === '#F6D55C';
    let s = '';
    // 다리, 신발
    s += `<rect x="70" y="196" width="26" height="46" rx="6" fill="${pc}" ${OUT}/><rect x="104" y="196" width="26" height="46" rx="6" fill="${pc}" ${OUT}/>`;
    s += `<ellipse cx="82" cy="246" rx="16" ry="8" fill="#4A3B36" ${OUT}/><ellipse cx="118" cy="246" rx="16" ry="8" fill="#4A3B36" ${OUT}/>`;
    // 팔
    [[40, 50, 'L'], [140, 150, 'R']].forEach(([x, hx, side]) => {
      let a = `<rect x="${x}" y="132" width="20" height="62" rx="10" fill="${sleeveFull ? tc : sk}" ${OUT}/>`;
      if (!sleeveFull) a += `<rect x="${x}" y="132" width="20" height="30" rx="10" fill="${tc}" ${OUT}/>`;
      if (c.top === 'pe') a += `<rect x="${x + 8}" y="136" width="4" height="54" fill="#fff"/>`;
      if (c.top === 'hanbok') ['#E5484D', '#F6C343', '#4F7BE8', '#6CC56A'].forEach((col, i) => { a += `<rect x="${x + 1.5}" y="${150 + i * 9}" width="17" height="9" fill="${col}"/>`; });
      a += `<circle cx="${hx}" cy="198" r="9" fill="${sk}" ${OUT}/>`;
      if (side === 'R' && act === 'v' && !back) a += `<path d="M146,204 L140,224 M154,204 L160,224" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M146,204 L140,224 M154,204 L160,224" stroke="${sk}" stroke-width="5.5" stroke-linecap="round"/>`;
      s += armWrap(a, side, back ? null : act);
    });
    // 목
    s += `<rect x="90" y="112" width="20" height="18" fill="${sk}" ${OUT}/>`;
    if (c.top === 'hoodie' && !back) s += `<path d="M62,128 C68,108 132,108 138,128 C126,138 74,138 62,128Z" fill="${shade(tc, -0.18)}" ${OUT}/>`;
    // 몸통
    s += `<path d="M60,140 C60,128 76,122 100,122 C124,122 140,128 140,140 L142,204 L58,204 Z" fill="${tc}" ${OUT}/>`;
    if (c.top === 'stripe') s += `<g fill="${tc === '#FFFFFF' ? '#4F7BE8' : '#ffffff'}" opacity=".6"><rect x="60" y="148" width="80" height="8"/><rect x="60" y="166" width="81" height="8"/><rect x="59" y="184" width="82" height="8"/></g>`;
    if (c.top === 'hoodie') {
      if (back) s += `<path d="M68,126 C66,160 134,160 132,126 C120,118 80,118 68,126Z" fill="${shade(tc, -0.18)}" ${OUT}/>`;
      else s += `<path d="M76,174 L124,174 L130,200 L70,200 Z" fill="${shade(tc, -0.1)}" ${OUT}/><path d="M92,130 L90,152 M108,130 L110,152" stroke="${shade(tc, -0.4)}" stroke-width="3" stroke-linecap="round"/>`;
    }
    if (c.top === 'collar') {
      if (back) s += `<path d="M80,124 C90,132 110,132 120,124 L118,134 C106,140 94,140 82,134 Z" fill="#fff" ${OUT}/>`;
      else s += `<path d="M84,122 L100,140 L90,150 Z M116,122 L100,140 L110,150 Z" fill="#fff" ${OUT}/><g fill="${LINE}"><circle cx="100" cy="158" r="2.5"/><circle cx="100" cy="174" r="2.5"/><circle cx="100" cy="190" r="2.5"/></g>`;
    }
    if (c.top === 'tee' && !back) s += `<path d="M88,124 Q100,134 112,124" fill="none" stroke="${shade(tc, -0.3)}" stroke-width="2.5"/>`;
    if (c.top === 'pe') {
      s += `<path d="M86,124 Q100,132 114,124" fill="none" stroke="#fff" stroke-width="3"/>`;
      if (!back) s += `<path d="M100,130 L100,204" stroke="${light ? '#9aa' : '#fff'}" stroke-width="3"/>`;
    }
    if (c.top === 'soccer') {
      const nc = light ? '#3B3F4A' : '#fff';
      if (!back) s += `<path d="M88,123 L100,136 L112,123" fill="none" stroke="${nc}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<text x="100" y="${back ? 186 : 184}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="${back ? 40 : 30}" fill="${nc}" stroke="${LINE}" stroke-width="1.2">10</text>`;
    }
    if (c.top === 'dress') {
      s += `<path d="M60,176 L140,176 L158,228 C120,236 80,236 42,228 Z" fill="${tc}" ${OUT}/>`;
      s += `<path d="M62,178 L138,178" stroke="${shade(tc, -0.25)}" stroke-width="4"/>`;
      if (!back) s += `<path d="M86,124 Q100,140 114,124" fill="#fff" ${OUT}/>`;
    }
    if (c.top === 'hanbok' && !back) {
      const rc = tc === '#F25C54' ? '#4F7BE8' : '#E5484D';
      s += `<path d="M84,124 L114,162" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="M84,124 L114,162" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      s += `<path d="M114,160 C110,172 106,184 102,196 M114,160 C118,174 122,184 126,192" fill="none" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/><path d="M114,160 C110,172 106,184 102,196 M114,160 C118,174 122,184 126,192" fill="none" stroke="${rc}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return s;
  }
  /** 동작에 따라 앞에 덧붙이는 그림 (하트) */
  function actExtras(act) {
    if (act !== 'heart') return '';
    const H = 'M0,10 C-22,-4 -14,-22 0,-10 C14,-22 22,-4 0,10 Z';
    const floatH = (x, y, d) => `<g transform="translate(${x},${y})"><g><path d="${H}" transform="scale(.5)" fill="#FF5C93" stroke="${LINE}" stroke-width="2.5"/>` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;0 -30" dur="1.6s" begin="${d}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${d}s" repeatCount="indefinite"/></g></g>`;
    return `<g transform="translate(100,168)"><path d="${H}" fill="#FF5C93" stroke="${LINE}" stroke-width="2.5"><animateTransform attributeName="transform" type="scale" values="1;1.3;1" dur="0.9s" repeatCount="indefinite"/></path></g>` +
      floatH(170, 60, 0) + floatH(30, 70, 0.8);
  }
  /**
   * 캐릭터 SVG 문자열. view: 'front' | 'back'. opts.crop: 'full'(기본) | 'bust' | 'head'
   * opts.act: true 이면 고른 동작(손 흔들기·브이·점프·하트)을 움직여서 보여 줘요(앞모습만).
   */
  EC.charSVG = function (raw, view, opts) {
    const c = norm(raw), o = opts || {};
    const sk = SKIN[c.skin], h = hairParts(c), back = view === 'back';
    const act = o.act && !back ? c.act : null;
    const sty = c.style;
    const vb = o.crop === 'head' ? '28 -4 144 144' : o.crop === 'bust' ? '10 -6 180 216' : '0 -6 200 264';
    let s = '';
    if (act === 'jump') s += `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -20;0 0" keyTimes="0;0.45;1" calcMode="spline" keySplines="0.2 0.6 0.4 1;0.6 0 0.8 0.4" dur="0.7s" repeatCount="indefinite"/>`;
    if (!back) s += h.back;
    s += bodySVG(c, view, act);
    s += `<circle cx="55" cy="86" r="9" fill="${sk}" ${OUT}/><circle cx="145" cy="86" r="9" fill="${sk}" ${OUT}/>`;
    s += `<circle cx="100" cy="78" r="46" fill="${sk}" ${OUT}/>`;
    if (sty === 'water') s += `<circle cx="100" cy="78" r="44" fill="url(#ECSID_hd)"/>`;
    if (back) {
      s += h.backView + accSVG(c, 'back');
    } else {
      if (c.blush) s += `<ellipse cx="71" cy="100" rx="8" ry="5" fill="#FF8C9E" opacity=".55"/><ellipse cx="129" cy="100" rx="8" ry="5" fill="#FF8C9E" opacity=".55"/>`;
      if (sty !== 'basic' && !c._noEyes) s += [82, 118].map((x) => `<path d="M${x - 8},72 Q${x},68 ${x + 8},72" fill="none" stroke="#4a3330" stroke-width="2" stroke-linecap="round" opacity=".8"/>`).join('') +
        `<path d="M98,95 Q100,97 102,95" fill="none" stroke="#c98b74" stroke-width="1.8" stroke-linecap="round"/>`;
      s += (c._noEyes ? '' : eyesSVG(c)) + (c._noMouth ? '' : mouthSVG(c)) + h.front;
      if (sty === 'anime' && !c._noHair && c.acc !== 'cap') s += `<path d="M68,50 Q100,36 132,50" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>`;
      s += accSVG(c, 'front') + actExtras(act);
    }
    if (act === 'jump') s += '</g>';
    if (sty !== 'basic') s = styled(s, sty);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${o.cls || ''}" aria-hidden="true"${act ? ' style="overflow:visible"' : ''}>` + s + '</svg>';
  };
  /* 수채화·애니메이션 그림체: 굵은 검은 테두리를 그 색보다 조금 진한 가는 선으로 바꾸고, 그림자를 얹어요 */
  let SID = 0;
  const BIG = 'x="-60" y="-80" width="320" height="400"';
  function styled(s, sty) {
    const id = 'ecs' + (++SID), w = sty === 'water';
    s = s.replace(/<(path|rect|circle|ellipse|g)\b([^>]*?)fill="(#[0-9A-Fa-f]{6})"([^>]*?)stroke="#3a2a24" stroke-width="3"/g,
      (m, t, a, f, b) => `<${t}${a}fill="${f}"${b}stroke="${shade(f, w ? -0.32 : -0.45)}" stroke-width="${w ? 1.6 : 1.8}"`);
    s = s.split(LINE).join(w ? '#5a3d30' : '#3a2430').split('ECSID_').join(id);
    const stops = w
      ? '<stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#d8ab99"/>'
      : '<stop offset="0" stop-color="#fff"/><stop offset=".64" stop-color="#fff"/><stop offset=".64" stop-color="#e2d9ee"/><stop offset="1" stop-color="#e2d9ee"/>';
    const wob = w ? `<filter id="${id}w" filterUnits="userSpaceOnUse" ${BIG}><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${SID % 9}"/>` +
      `<feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="saturate" values="0.85"/></filter>` +
      `<radialGradient id="${id}hd" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#b8735e" stop-opacity=".18"/></radialGradient>` : '';
    return `<defs><linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="170" y2="250">${stops}</linearGradient>${wob}` +
      `<filter id="${id}k" filterUnits="userSpaceOnUse" ${BIG}><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>` +
      `<g id="${id}c"${w ? ` filter="url(#${id}w)"` : ''}>${s}</g>` +
      `<mask id="${id}m" maskUnits="userSpaceOnUse" ${BIG}><use href="#${id}c" filter="url(#${id}k)"/></mask></defs>` +
      `<use href="#${id}c"/><g mask="url(#${id}m)" style="mix-blend-mode:multiply"><rect ${BIG} fill="url(#${id}s)"/></g>`;
  }

  /* ---------- 교실 자리 배치 ----------
     자리 이름은 '줄-자리' (예: '3-2'). 줄(col)은 교실 앞을 보고 왼쪽부터, 자리(row)는 앞에서부터 세요.
     배치(layout) = { cols: 줄 수, rows: 줄마다 자리 수, pair: 짝끼리 붙이기, off: ['5-1', …] 비워 둘 자리 } */
  EC.DEFAULT_LAYOUT = { cols: 6, rows: 4, pair: true, off: [] };
  EC.parseLayout = function (x) {
    let o = x;
    if (typeof x === 'string') { try { o = JSON.parse(x); } catch (e) { o = null; } }
    o = o && typeof o === 'object' ? o : EC.DEFAULT_LAYOUT;
    const cols = Math.max(1, Math.min(8, Math.round(+o.cols) || EC.DEFAULT_LAYOUT.cols));
    const rows = Math.max(1, Math.min(7, Math.round(+o.rows) || EC.DEFAULT_LAYOUT.rows));
    const off = (Array.isArray(o.off) ? o.off : []).filter((id) => { const [c, r] = String(id).split('-').map(Number); return c >= 1 && c <= cols && r >= 1 && r <= rows; });
    return { cols, rows, pair: !!o.pair, off: Array.from(new Set(off)) };
  };
  EC.seatsOf = function (L) {
    const a = [];
    for (let c = 1; c <= L.cols; c++) for (let r = 1; r <= L.rows; r++) if (!L.off.includes(c + '-' + r)) a.push(c + '-' + r);
    return a;
  };
  EC.setLayout = function (x) { EC.layout = EC.parseLayout(x); EC.SEATS = EC.seatsOf(EC.layout); return EC.layout; };
  EC.setLayout(EC.DEFAULT_LAYOUT);
  const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째'];
  EC.seatLabel = function (id) {
    if (!id) return '자리 없음';
    const col = +id.split('-')[0];
    const inCol = EC.SEATS.filter((s) => +s.split('-')[0] === col).sort((a, b) => a.split('-')[1] - b.split('-')[1]);
    const n = inCol.indexOf(id) + 1;
    return n ? `${col}줄 ${ORD[n]} 자리` : '없어진 자리';
  };
  EC.seatGeom = function (id) {
    const L = EC.layout, [col, row] = id.split('-').map(Number);
    const t = L.rows > 1 ? (row - 1) / (L.rows - 1) : 0.6;
    const y = 515 + 375 * (0.75 * t + 0.25 * t * t);
    const w = 1140 + (y - 430) * 2.26;
    const unit = (c) => (c - 1) + (L.pair ? Math.floor((c - 1) / 2) * 0.6 : 0);
    const U = unit(L.cols);
    const k = U > 0 ? Math.min(0.165, 1380 / (2180 * U)) : 0.165;
    const fit = Math.pow(Math.min(1, k / 0.155), 0.7) * Math.min(1, 5 / L.rows);
    return { col, row, x: 800 + (unit(col) - U / 2) * w * k, y, s: (w / 2200) * 0.74 * fit };
  };

  /* ---------- 교실 그림 (1600×900) ---------- */
  EC.TV = { x: 600, y: 98, w: 400, h: 226 };
  EC.classroomSVG = function (opt) {
    const o = opt || {};
    const wl = (x) => [40 - (x - 1370) * (40 / 230), 430 + (x - 1370) * (470 / 230)];
    let win = '';
    [[1392, 1470], [1500, 1580]].forEach(([a, b]) => {
      const [ta, ba] = wl(a), [tb, bb] = wl(b);
      const ya1 = ta + (ba - ta) * 0.16, ya2 = ta + (ba - ta) * 0.6, yb1 = tb + (bb - tb) * 0.16, yb2 = tb + (bb - tb) * 0.6;
      win += `<polygon points="${a},${ya1} ${b},${yb1} ${b},${yb2} ${a},${ya2}" fill="url(#sky)" stroke="#fff" stroke-width="8"/>`;
      win += `<line x1="${(a + b) / 2}" y1="${(ya1 + yb1) / 2}" x2="${(a + b) / 2}" y2="${(ya2 + yb2) / 2}" stroke="#fff" stroke-width="5"/>`;
    });
    let planks = '';
    for (let i = -6; i <= 6; i++) planks += `<line x1="${800 + i * 95}" y1="430" x2="${800 + i * 200}" y2="900" stroke="#C49A6C" stroke-width="2"/>`;
    [470, 525, 595, 690, 800].forEach((y) => { planks += `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="#C9A174" stroke-width="1.5" opacity=".55"/>`; });
    const T = EC.TV, L = EC.layout;
    // 선생님 책상: 맨 앞 구석 자리가 비어 있으면 그곳에, 아니면 왼쪽 구석에 작게
    const deskT = L.off.includes(L.cols + '-1') ? 'translate(1190,436)' : L.off.includes('1-1') ? 'translate(250,436)' : 'translate(236,452) scale(.55)';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="room-svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CD3F5"/><stop offset="1" stop-color="#DDF1FC"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D3AA7B"/><stop offset="1" stop-color="#E2BE91"/></linearGradient>
    <linearGradient id="board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5F4B"/><stop offset="1" stop-color="#28513F"/></linearGradient>
  </defs>
  <polygon points="0,0 1600,0 1370,40 230,40" fill="#F3EBDD"/>
  <rect x="230" y="40" width="1140" height="390" fill="#F7F0E3"/>
  <rect x="230" y="398" width="1140" height="32" fill="#E4D5BE"/>
  <polygon points="0,0 230,40 230,430 0,900" fill="#EADFCC"/>
  <polygon points="1600,0 1370,40 1370,430 1600,900" fill="#EEE4D3"/>
  ${win}
  <polygon points="30,250 190,190 190,330 30,420" fill="#F4D58D" stroke="#C9A36A" stroke-width="5"/>
  <g fill="#fff" opacity=".9"><polygon points="50,262 95,245 95,290 50,308"/><polygon points="110,238 172,215 172,262 110,284"/><polygon points="55,330 120,305 120,345 55,372"/></g>
  <polygon points="230,430 1370,430 1600,900 0,900" fill="url(#floor)"/>
  ${planks}
  <rect x="292" y="142" width="1016" height="216" rx="8" fill="#9A7650"/>
  <rect x="302" y="152" width="996" height="196" rx="4" fill="url(#board)"/>
  <rect x="296" y="356" width="1008" height="12" rx="4" fill="#8A6845"/>
  <g transform="translate(1250,96)"><circle r="30" fill="#fff" stroke="#6B5B4E" stroke-width="5"/><line x1="0" y1="0" x2="0" y2="-18" stroke="#333" stroke-width="4" stroke-linecap="round"/><line x1="0" y1="0" x2="13" y2="6" stroke="#333" stroke-width="3" stroke-linecap="round"/></g>
  <text x="446" y="240" class="chalk" text-anchor="middle">${EC.esc(o.boardLeft || '')}</text>
  <text x="1154" y="240" class="chalk" text-anchor="middle">${EC.esc(o.boardRight || '')}</text>
  <rect x="${T.x - 12}" y="${T.y - 12}" width="${T.w + 24}" height="${T.h + 24}" rx="12" fill="#1C1F26"/>
  <rect x="${T.x + T.w / 2 - 60}" y="${T.y + T.h + 12}" width="120" height="10" rx="4" fill="#30343D"/>
  <g transform="${deskT}"><polygon points="0,0 150,0 170,40 -12,40" fill="#B98A5C" stroke="#8C6440" stroke-width="3"/><rect x="-12" y="40" width="182" height="50" fill="#A77A4E" stroke="#8C6440" stroke-width="3"/><rect x="20" y="-18" width="44" height="18" rx="3" fill="#E5484D"/><rect x="90" y="-26" width="40" height="26" rx="3" fill="#fff" stroke="#999" stroke-width="2"/></g>
</svg>`;
  };
  /** 책상(뒤에서 본 모습), 의자 등받이 */
  EC.deskSVG = function () {
    return `<svg viewBox="0 0 240 120" class="desk-svg" aria-hidden="true"><polygon points="20,10 220,10 236,54 4,54" fill="#E9C99A" stroke="#9B7449" stroke-width="4" stroke-linejoin="round"/><rect x="4" y="54" width="232" height="14" fill="#C99E6A" stroke="#9B7449" stroke-width="4"/><rect x="18" y="68" width="10" height="46" fill="#8C8F98"/><rect x="212" y="68" width="10" height="46" fill="#8C8F98"/></svg>`;
  };
  EC.chairSVG = function () {
    return `<svg viewBox="0 0 160 120" class="chair-svg" aria-hidden="true"><rect x="10" y="6" width="140" height="62" rx="14" fill="#5B8BD9" stroke="#36598F" stroke-width="5"/><rect x="28" y="66" width="12" height="54" fill="#8C8F98"/><rect x="120" y="66" width="12" height="54" fill="#8C8F98"/></svg>`;
  };
  /** 자리 하나(책상+캐릭터+의자)를 그리는 요소를 만들어요. 1600×900 좌표 안에 놓여요. */
  EC.makeSeatEl = function (id, ch) {
    const g = EC.seatGeom(id), s = g.s;
    const el = document.createElement('div');
    el.className = 'seat';
    el.dataset.seat = id;
    el.style.zIndex = String(g.row * 10);
    const deskW = 230 * s, deskH = 115 * s;
    const chW = 200 * s * 1.3, chH = 264 * s * 1.3;
    const chairW = 150 * s, chairH = 112 * s;
    el.innerHTML =
      `<div class="desk" style="left:${g.x - deskW / 2}px;top:${g.y - 100 * s}px;width:${deskW}px;height:${deskH}px">${EC.deskSVG()}</div>` +
      `<div class="kid" style="left:${g.x - chW / 2}px;top:${g.y - 236 * s}px;width:${chW}px;height:${chH}px">${ch ? EC.charSVG(ch, 'back') : ''}</div>` +
      `<div class="chair" style="left:${g.x - chairW / 2}px;top:${g.y - 52 * s}px;width:${chairW}px;height:${chairH}px">${EC.chairSVG()}</div>` +
      `<div class="tag" style="left:${g.x}px;top:${g.y - 190 * s}px;font-size:${Math.round(30 * s + 7)}px"></div>`;
    return el;
  };

  /* ---------- 1600×900 무대를 창 크기에 맞추기 ---------- */
  EC.fitStage = function (stage, holder) {
    const fit = () => {
      const W = holder.clientWidth, H = holder.clientHeight;
      const k = Math.min(W / 1600, H / 900);
      stage.style.transform = `translate(${(W - 1600 * k) / 2}px,${(H - 900 * k) / 2}px) scale(${k})`;
    };
    fit();
    window.addEventListener('resize', fit);
    return fit;
  };

  /* ---------- 컴퓨터 목소리 ---------- */
  EC.VOICE_PRESETS = [
    { key: 'normal', label: '😊 보통', pitch: 1, rate: 1 },
    { key: 'baby', label: '👶 아기', pitch: 1.8, rate: 1.05 },
    { key: 'squirrel', label: '🐿️ 다람쥐', pitch: 2, rate: 1.45 },
    { key: 'bear', label: '🐻 곰돌이', pitch: 0.45, rate: 0.85 },
    { key: 'robot', label: '🤖 로봇', pitch: 0.1, rate: 0.8 },
    { key: 'turtle', label: '🐢 느릿느릿', pitch: 0.9, rate: 0.65 }
  ];
  /* 목소리의 v 값: 0 = 여자 목소리, 1 = 남자 목소리 (기기마다 들어 있는 목소리가 달라서 번호 대신 남녀로 골라요) */
  EC.DEFAULT_VOICE = { v: 0, pitch: 1, rate: 1, preset: 'normal' };
  EC.GENDERS = [{ v: 0, label: '👧 여자 목소리' }, { v: 1, label: '👦 남자 목소리' }];
  const MALE = /injoon|hyunsu|bongjin|gookmin|minsu|jinho|\bmale\b/i;
  let voiceCache = [];
  /** 자연스러운 목소리(엣지의 'Natural')를 먼저, 그다음 컴퓨터 안 목소리, 구글 목소리는 마지막 */
  function voiceRank(v) {
    if (/natural|neural/i.test(v.name)) return 0;
    if (!/google/i.test(v.name)) return 1;
    return 2;
  }
  EC.koVoices = function () {
    if (!('speechSynthesis' in window)) return [];
    const all = speechSynthesis.getVoices().filter((v) => /^ko/i.test(v.lang));
    all.sort((a, b) => voiceRank(a) - voiceRank(b) || a.name.localeCompare(b.name));
    voiceCache = all;
    return all;
  };
  EC.isMaleVoice = (v) => MALE.test(v.name);
  /** 남녀(g: 0 여자, 1 남자)에 맞는 목소리를 골라요. 맞는 남자 목소리가 없으면 여자 목소리를 낮춰서 써요(lower: true). */
  EC.pickVoice = function (g) {
    const list = voiceCache.length ? voiceCache : EC.koVoices();
    if (!list.length) return { voice: null, lower: g === 1 };
    const want = list.filter((v) => EC.isMaleVoice(v) === (g === 1));
    if (want.length) return { voice: want[0], lower: false };
    return { voice: list[0], lower: g === 1 && !EC.isMaleVoice(list[0]) };
  };
  /** 상영 화면에서 보여 줄 목소리 이름 */
  EC.voiceSummary = function () {
    return EC.GENDERS.map((G) => {
      const p = EC.pickVoice(G.v);
      const nm = p.voice ? p.voice.name.replace(/^Microsoft\s+/i, '').replace(/\s*-\s*Korean.*$/i, '') : '기본 목소리';
      return `${G.label.split(' ')[0]} ${nm}${p.lower ? ' (낮춰서)' : ''}`;
    }).join(' · ');
  };
  EC.voicesReady = function () {
    return new Promise((res) => {
      if (!('speechSynthesis' in window)) return res([]);
      const v = EC.koVoices();
      if (v.length) return res(v);
      let done = false;
      const fin = () => { if (!done) { done = true; res(EC.koVoices()); } };
      speechSynthesis.addEventListener('voiceschanged', fin, { once: true });
      setTimeout(fin, 2500);
    });
  };
  EC.voiceName = function (i) { return (EC.GENDERS[(+i || 0) % 2] || EC.GENDERS[0]).label; };
  let speakTimer = null;
  /** 말하기. 끝나면 풀리는 약속(Promise)을 돌려줘요. onBoundary(글자위치)로 자막을 맞출 수 있어요. */
  EC.speak = function (text, voice, onBoundary) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || !text) return setTimeout(resolve, 1500);
      speechSynthesis.cancel();
      const vc = Object.assign({}, EC.DEFAULT_VOICE, voice || {});
      const u = new SpeechSynthesisUtterance(text);
      const pick = EC.pickVoice((+vc.v || 0) % 2);
      if (pick.voice) u.voice = pick.voice;
      u.lang = 'ko-KR';
      let pitch = Math.max(0, Math.min(2, +vc.pitch || 1));
      if (pick.lower) pitch *= 0.7; // 남자 목소리가 없으면 여자 목소리를 낮춰요
      // 구글 목소리는 아주 높거나 낮으면 소리가 깨져요. 그럴 땐 덜 높게/덜 낮게 해요.
      if (pick.voice && /google/i.test(pick.voice.name)) pitch = Math.max(0.6, Math.min(1.4, pitch));
      u.pitch = pitch;
      u.rate = Math.max(0.5, Math.min(2, +vc.rate || 1));
      let finished = false;
      const fin = () => { if (finished) return; finished = true; clearTimeout(speakTimer); resolve(); };
      u.onend = fin; u.onerror = fin;
      if (onBoundary) u.onboundary = (e) => onBoundary(e.charIndex);
      // 목소리가 끝 신호를 안 보내는 경우를 대비한 안전장치
      clearTimeout(speakTimer);
      speakTimer = setTimeout(fin, 2500 + (text.length * 330) / u.rate);
      speechSynthesis.speak(u);
    });
  };
  EC.stopSpeak = function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); clearTimeout(speakTimer); };

  /* ---------- 저장소 연결 ----------
     선생님마다 자기 구글 시트(Apps Script 웹 앱)에 연결해요.
     연결 정보(k)는 주소 뒤 ?k=… 로 전해지고, 이 기기에 기억돼요. k='demo' 이면 체험 모드. */
  EC.idFromUrl = function (u) {
    u = String(u || '').trim();
    const m = u.match(/\/macros\/s\/([\w-]{20,})\/(exec|dev)/);
    if (m) return m[1];
    if (/^[\w-]{20,}$/.test(u)) return u;
    return '';
  };
  (function resolveApi() {
    const q = new URLSearchParams(location.search);
    let k = q.get('k') || (q.has('demo') ? 'demo' : '');
    if (k && (k === 'demo' || EC.idFromUrl(k))) localStorage.setItem('ec_api', k === 'demo' ? 'demo' : EC.idFromUrl(k));
    k = localStorage.getItem('ec_api') || EC.idFromUrl((window.EC_CONFIG && window.EC_CONFIG.API_URL) || '');
    EC.apiKey = k || '';
    EC.isDemo = k === 'demo';
    EC.hasBackend = !!k;
    EC.API_URL = k && k !== 'demo' ? 'https://script.google.com/macros/s/' + k + '/exec' : '';
  })();
  EC.setApiKey = function (k) { if (k) localStorage.setItem('ec_api', k); else localStorage.removeItem('ec_api'); };
  /** 같은 연결 정보를 담은 다른 화면 주소 (예: 학생 주소) */
  EC.linkTo = function (page) {
    const u = new URL(page, location.href);
    u.search = ''; u.hash = '';
    if (EC.apiKey) u.searchParams.set('k', EC.apiKey);
    return u.href;
  };
  EC.api = async function (fn, args) {
    if (EC.isDemo) return demoApi(fn, args || {});
    if (!EC.API_URL) return { ok: false, err: 'no_backend' };
    let lastErr;
    for (let t = 0; t < 3; t++) {
      try {
        const r = await fetch(EC.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ fn }, args || {})) });
        return await r.json();
      } catch (e) { lastErr = e; await EC.sleep(800 * (t + 1)); }
    }
    return { ok: false, err: 'network', detail: String(lastErr) };
  };
  EC.errText = function (r) {
    const m = { network: '인터넷 연결이 잠깐 안 돼요. 다시 눌러 주세요. (구글 시트 연결이 잘못됐을 수도 있어요)', code: '입장 코드가 맞지 않아요.', seat_taken: '그 자리는 방금 다른 친구가 골랐어요. 다른 자리를 골라 주세요.', pw: '비밀번호가 맞지 않아요.', no_student: '명단에 없는 번호예요.', bad_seat: '자리를 다시 골라 주세요.', no_backend: '선생님이 알려 주신 주소로 들어와 주세요.' };
    return m[r && r.err] || '문제가 생겼어요. 다시 해 볼까요? (' + ((r && (r.detail || r.err)) || '?') + ')';
  };

  /* ---------- 설정 도우미 ---------- */
  EC.SET_KEYS = ['className', 'teacherName', 'period', 'code', 'title', 'ending', 'layout'];
  EC.schoolYear = function () { const d = new Date(); return d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1; };
  EC.titleOf = (S) => (S && S.title) || '우리들의 엔딩크레딧';
  EC.classOf = (S) => (S && S.className) || '우리 반';
  EC.endingOf = (S) => (S && S.ending) || '고마웠어, ' + EC.classOf(S) + '!';

  /* ----- 체험 모드: 이 브라우저 안에만 가짜 자료를 저장해요 ----- */
  const DEMO_KEY = 'ec_demo_db_v2';
  const DEMO_NAMES = ['김하나', '이두리', '박세나', '최네오', '정다솜', '강여울', '조나래', '윤마루', '장보라', '임하늘', '한가람', '오누리', '서다온', '신바다', '권새봄', '황라온', '안도담', '송해솔', '전아라', '홍우주', '고은별', '문한결', '양초롱', '배시원'];
  const DEMO_MSGS = ['1년 동안 같이 놀아줘서 고마워! 다음 학년에도 친하게 지내자!', '선생님, 재미있게 가르쳐 주셔서 감사합니다!', '체육 시간이 제일 재미있었어. 다들 안녕!', '우리 반 최고! 잊지 않을게.', '현장체험학습 갔던 날이 생각나. 모두 고마워!', '내년에도 같은 반이 되면 좋겠다~', '친구들아 사랑해! 방학 잘 보내!', '처음엔 어색했는데 지금은 다 친구가 됐어. 고마워!'];
  function demoLoad() {
    try { const d = JSON.parse(localStorage.getItem(DEMO_KEY)); if (d && d.students) return d; } catch (e) { /* 처음 */ }
    const L = EC.parseLayout(EC.DEFAULT_LAYOUT), seats = EC.seatsOf(L);
    const d = { settings: { className: '체험반', teacherName: '담임 선생님', period: EC.schoolYear() + '학년도', code: '1234', pw: '', title: '', ending: '', layout: JSON.stringify(L) }, students: [] };
    DEMO_NAMES.forEach((name, i) => {
      const filled = i < 21;
      d.students.push({ no: i + 1, name, seat: filled ? seats[(i * 7) % seats.length] : '', char: filled ? EC.randomChar() : null, msg: filled ? DEMO_MSGS[i % DEMO_MSGS.length] : '', voice: filled ? { v: i % 2, pitch: EC.VOICE_PRESETS[i % 6].pitch, rate: EC.VOICE_PRESETS[i % 6].rate, preset: EC.VOICE_PRESETS[i % 6].key } : null, time: filled ? Date.now() - i * 60000 : 0, exclude: false });
    });
    demoSave(d);
    return d;
  }
  function demoSave(d) { localStorage.setItem(DEMO_KEY, JSON.stringify(d)); }
  EC.demoReset = function () { localStorage.removeItem(DEMO_KEY); };
  async function demoApi(fn, a) {
    await EC.sleep(150);
    const d = demoLoad(), S = d.settings;
    const pub = (s) => ({ no: s.no, name: s.name, seat: s.seat, char: s.char, submitted: !!s.time });
    const auth = () => (S.pw && a.pw === S.pw);
    const find = (no) => d.students.find((s) => s.no === +no);
    const publicSet = () => { const o = {}; EC.SET_KEYS.forEach((k) => (o[k] = S[k] || '')); return o; };
    switch (fn) {
      case 'roster': if (String(a.code).trim() !== S.code) return { ok: false, err: 'code' }; return { ok: true, className: S.className, title: S.title, layout: S.layout, students: d.students.map(pub) };
      case 'mine': { if (String(a.code).trim() !== S.code) return { ok: false, err: 'code' }; const s = find(a.no); if (!s) return { ok: false, err: 'no_student' }; return { ok: true, student: s }; }
      case 'submit': {
        if (String(a.code).trim() !== S.code) return { ok: false, err: 'code' };
        const s = find(a.no); if (!s) return { ok: false, err: 'no_student' };
        if (!EC.seatsOf(EC.parseLayout(S.layout)).includes(a.seat)) return { ok: false, err: 'bad_seat' };
        if (d.students.some((o) => o.no !== s.no && o.seat === a.seat)) return { ok: false, err: 'seat_taken' };
        Object.assign(s, { seat: a.seat, char: a.char, msg: String(a.msg || '').slice(0, 100), voice: a.voice, time: Date.now() });
        demoSave(d); return { ok: true };
      }
      case 'tStatus': return { ok: true, hasPw: !!S.pw };
      case 'tSetPw': if (S.pw) return { ok: false, err: 'pw' }; S.pw = a.pw; demoSave(d); return { ok: true };
      case 'tAll': if (!auth()) return { ok: false, err: 'pw' }; return { ok: true, settings: publicSet(), students: d.students };
      case 'tSettings': if (!auth()) return { ok: false, err: 'pw' }; EC.SET_KEYS.forEach((k) => { if (a.settings[k] != null) S[k] = typeof a.settings[k] === 'string' ? a.settings[k] : JSON.stringify(a.settings[k]); }); demoSave(d); return { ok: true };
      case 'tRoster': {
        if (!auth()) return { ok: false, err: 'pw' };
        const names = a.names.map((n) => String(n).trim()).filter(Boolean);
        d.students = names.map((name, i) => Object.assign(find(i + 1) || { no: i + 1, seat: '', char: null, msg: '', voice: null, time: 0, exclude: false }, { name }));
        demoSave(d); return { ok: true };
      }
      case 'tStudent': {
        if (!auth()) return { ok: false, err: 'pw' };
        const s = find(a.no); if (!s) return { ok: false, err: 'no_student' };
        const p = a.patch || {};
        if (p.clear) Object.assign(s, { seat: '', char: null, msg: '', voice: null, time: 0 });
        if (p.msg != null) s.msg = String(p.msg).slice(0, 100);
        if (p.exclude != null) s.exclude = !!p.exclude;
        demoSave(d); return { ok: true };
      }
      case 'tChangePw': if (!auth()) return { ok: false, err: 'pw' }; S.pw = a.newPw; demoSave(d); return { ok: true };
      case 'tNewYear': {
        if (!auth()) return { ok: false, err: 'pw' };
        d.students = []; S.code = String(1000 + Math.floor(Math.random() * 9000)); S.period = EC.schoolYear() + '학년도';
        demoSave(d); return { ok: true, code: S.code, archived: '체험 모드라 보관하지 않았어요' };
      }
    }
    return { ok: false, err: 'fn' };
  }
})();
