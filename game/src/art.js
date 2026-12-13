// Hand-drawn SVG portraits for SOLUNA. Every enemy is a big readable
// silhouette with eyes and a signature shape, drawn from primitives so the
// game ships zero image files and stays fully offline.

const wrap = (inner) =>
  `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const eyes = (x1, y, x2, color = '#ffe9a8', r = 7) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
   <circle cx="${x1}" cy="${y}" r="${r / 2.4}" fill="#160f24"/><circle cx="${x2}" cy="${y}" r="${r / 2.4}" fill="#160f24"/>`;

export function heroArt() {
  return wrap(`
    <path d="M100 18 L138 70 L128 186 L72 186 L62 70 Z" fill="#2b1b4d"/>
    <path d="M100 18 L138 70 L128 186 L100 186 Z" fill="#3d2670"/>
    <path d="M62 70 L20 150 L52 158 L72 96 Z" fill="#ffb340"/>
    <path d="M138 70 L180 150 L148 158 L128 96 Z" fill="#7dd7ff"/>
    <circle cx="100" cy="58" r="30" fill="#f2c49b"/>
    <path d="M68 52 Q100 8 132 52 L132 40 Q100 14 68 40 Z" fill="#160f24"/>
    <path d="M66 46 Q100 20 134 46 L126 58 Q100 40 74 58 Z" fill="#ffb340"/>
    
    ${eyes(88, 62, 112, '#2b1b4d', 5)}
    <path d="M90 78 Q100 84 110 78" stroke="#8a4b2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="17" fill="#ffd76a" stroke="#fff3c4" stroke-width="3"/>
    <path d="M100 95 A17 17 0 0 1 100 129 A13 17 0 0 0 100 95" fill="#2b3a8f"/>
    <rect x="78" y="140" width="18" height="26" rx="3" fill="#fff7e0" transform="rotate(-12 87 153)"/>
    <rect x="104" y="140" width="18" height="26" rx="3" fill="#dfe8ff" transform="rotate(12 113 153)"/>
    <path d="M72 186 L128 186 L136 198 L64 198 Z" fill="#160f24"/>`);
}

const ART = {
  scorpion: () => wrap(`
    <path d="M150 130 Q196 96 178 40 Q168 8 138 16 Q160 34 150 62 Q142 86 118 96" fill="none" stroke="#e8f6ff" stroke-width="17" stroke-linecap="round"/>
    <path d="M138 16 L122 44 L152 40 Z" fill="#ff5a5a"/>
    <ellipse cx="92" cy="128" rx="62" ry="42" fill="#bfe9ff"/>
    <ellipse cx="92" cy="118" rx="50" ry="32" fill="#e8f6ff"/>
    <path d="M40 108 Q4 84 16 52 Q44 66 56 92 Z" fill="#8fd4ff"/>
    <path d="M52 142 Q14 146 10 176 Q42 172 60 156 Z" fill="#8fd4ff"/>
    ${eyes(74, 112, 104, '#ff5a5a', 8)}
    <path d="M66 140 L78 128 L90 140 L102 128 L114 140" stroke="#2b3a8f" stroke-width="6" fill="none"/>
    <path d="M58 166 L44 190 M92 170 L88 194 M126 164 L140 188" stroke="#5aa8d8" stroke-width="9" stroke-linecap="round"/>`),
  jackal: () => wrap(`
    <path d="M52 78 L30 10 L76 48 Z" fill="#3a2a18"/><path d="M148 78 L170 10 L124 48 Z" fill="#3a2a18"/>
    <path d="M56 66 L44 28 L72 52 Z" fill="#ffb340"/><path d="M144 66 L156 28 L128 52 Z" fill="#ffb340"/>
    <ellipse cx="100" cy="104" rx="58" ry="66" fill="#8a5a2b"/>
    <path d="M100 38 L148 104 L124 176 L76 176 L52 104 Z" fill="#a9713a"/>
    <path d="M76 140 L124 140 L112 182 L88 182 Z" fill="#e8c49b"/>
    <ellipse cx="100" cy="152" rx="13" ry="9" fill="#160f24"/>
    ${eyes(76, 98, 124, '#ffd76a', 9)}
    <path d="M84 168 L92 182 L100 168 L108 182 L116 168" stroke="#fff7e0" stroke-width="6" fill="none"/>
    <path d="M40 120 Q10 150 26 186 M160 120 Q190 150 174 186" stroke="#6b4423" stroke-width="14" fill="none" stroke-linecap="round"/>`),
  cactus: () => wrap(`
    <path d="M78 190 L78 60 Q78 26 100 26 Q122 26 122 60 L122 190 Z" fill="#2e9e5b"/>
    <path d="M78 96 Q34 96 34 58 Q34 38 50 38 Q64 38 64 58 L64 78 L78 78 Z" fill="#35b468"/>
    <path d="M122 116 Q166 116 166 76 Q166 56 150 56 Q136 56 136 76 L136 98 L122 98 Z" fill="#35b468"/>
    <circle cx="100" cy="20" r="15" fill="#ff7ab8"/><circle cx="100" cy="20" r="7" fill="#ffd76a"/>
    ${eyes(88, 78, 112, '#fff7e0', 7)}
    <path d="M84 108 Q100 96 116 108" stroke="#14532d" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M88 130 l-8 -10 M112 146 l8 -10 M100 166 l0 -14 M50 66 l-10 -6 M150 84 l10 -6" stroke="#d9ffd9" stroke-width="5" stroke-linecap="round"/>
    <path d="M60 190 L140 190 L150 200 L50 200 Z" fill="#14532d"/>`),
  vulture: () => wrap(`
    <path d="M100 84 L8 30 Q26 108 74 128 Z" fill="#4a3a5e"/>
    <path d="M100 84 L192 30 Q174 108 126 128 Z" fill="#5e4a78"/>
    <ellipse cx="100" cy="128" rx="42" ry="52" fill="#6b5588"/>
    <circle cx="100" cy="66" r="30" fill="#f2c49b"/>
    <path d="M84 78 L116 78 L100 112 Z" fill="#ffb340"/>
    <path d="M100 96 L112 78 L100 112 Z" fill="#e08a1e"/>
    ${eyes(86, 60, 114, '#ff5a5a', 7)}
    <path d="M70 40 Q100 18 130 40 L122 52 Q100 38 78 52 Z" fill="#fff7e0"/>
    <path d="M82 178 L76 196 M118 178 L124 196" stroke="#ffb340" stroke-width="7" stroke-linecap="round"/>`),
  tortoise: () => wrap(`
    <path d="M18 156 Q22 66 100 58 Q178 66 182 156 Z" fill="#7a5a2e"/>
    <path d="M40 148 Q46 84 100 78 Q154 84 160 148 Z" fill="#9c7439"/>
    <path d="M100 78 L100 148 M58 96 L142 96 M66 124 L134 124" stroke="#5e4423" stroke-width="6"/>
    <circle cx="100" cy="112" r="17" fill="#ffd76a"/>
    <circle cx="176" cy="138" r="24" fill="#8fbf6b"/>
    ${eyes(170, 132, 186, '#160f24', 5)}
    <path d="M164 150 Q178 158 190 148" stroke="#3a5e2a" stroke-width="5" fill="none"/>
    <path d="M44 168 L34 194 M140 168 L150 194" stroke="#6b8f4e" stroke-width="16" stroke-linecap="round"/>`),
  djinn: () => wrap(`
    <path d="M100 196 Q70 160 84 128 Q60 104 78 74 Q88 56 100 40 Q112 56 122 74 Q140 104 116 128 Q130 160 100 196" fill="#ff7a3c"/>
    <path d="M100 180 Q84 152 94 128 Q80 108 92 84 Q96 72 100 62 Q104 72 108 84 Q120 108 106 128 Q116 152 100 180" fill="#ffb340"/>
    <circle cx="100" cy="52" r="27" fill="#c94f2e"/>
    <path d="M74 40 Q100 8 126 40 Q112 28 100 34 Q88 28 74 40" fill="#ffd76a"/>
    ${eyes(88, 52, 112, '#ffe9a8', 7)}
    <path d="M86 70 Q100 62 114 70" stroke="#5e1f10" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M66 96 Q30 110 22 146 M134 96 Q170 110 178 146" stroke="#e85f2e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="22" cy="152" r="12" fill="#ffd76a"/><circle cx="178" cy="152" r="12" fill="#ffd76a"/>`),
  moth: () => wrap(`
    <path d="M96 92 Q20 20 14 84 Q10 140 92 132 Z" fill="#b8c8ff"/>
    <path d="M104 92 Q180 20 186 84 Q190 140 108 132 Z" fill="#93a8ff"/>
    <circle cx="52" cy="86" r="17" fill="#2b3a8f"/><circle cx="52" cy="86" r="8" fill="#ffd76a"/>
    <circle cx="148" cy="86" r="17" fill="#2b3a8f"/><circle cx="148" cy="86" r="8" fill="#ffd76a"/>
    <ellipse cx="100" cy="120" rx="24" ry="58" fill="#e8ecff"/>
    <path d="M84 96 L116 96 M82 122 L118 122 M86 148 L114 148" stroke="#93a8ff" stroke-width="7"/>
    <circle cx="100" cy="58" r="22" fill="#f4f6ff"/>
    ${eyes(90, 56, 110, '#2b3a8f', 7)}
    <path d="M88 40 Q66 12 44 16 M112 40 Q134 12 156 16" stroke="#e8ecff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="16" r="7" fill="#ffd76a"/><circle cx="158" cy="16" r="7" fill="#ffd76a"/>`),
  golem: () => wrap(`
    <path d="M52 190 L58 92 L34 70 L52 34 L148 34 L166 70 L142 92 L148 190 Z" fill="#241a3d"/>
    <path d="M58 92 L100 60 L142 92 L138 190 L62 190 Z" fill="#37275e"/>
    <path d="M34 70 L6 150 L38 162 L52 104 Z" fill="#2e2050"/>
    <path d="M166 70 L194 150 L162 162 L148 104 Z" fill="#2e2050"/>
    <circle cx="100" cy="118" r="24" fill="#0e0a1e" stroke="#7dd7ff" stroke-width="4"/>
    <path d="M100 94 A24 24 0 0 1 100 142 A18 24 0 0 0 100 94" fill="#ffd76a"/>
    ${eyes(80, 58, 120, '#7dd7ff', 8)}
    <path d="M78 82 L92 74 L104 84 L118 74" stroke="#7dd7ff" stroke-width="5" fill="none"/>
    <path d="M52 40 L34 6 L74 28 M148 40 L166 6 L126 28" fill="#4a3678"/>`),
  serpent: () => wrap(`
    <path d="M30 186 Q100 150 170 186 L170 200 L30 200 Z" fill="#2e7d6b"/>
    <path d="M52 168 Q100 132 148 168" stroke="#3aa88c" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M100 160 Q76 108 100 66 Q112 44 138 40" stroke="#35a184" stroke-width="30" fill="none" stroke-linecap="round"/>
    <ellipse cx="146" cy="44" rx="34" ry="26" fill="#3aa88c"/>
    <path d="M150 60 L184 52 L156 74 Z" fill="#2e7d6b"/>
    ${eyes(138, 38, 160, '#ffd76a', 7)}
    <path d="M176 62 L196 58 M188 60 L194 50 M188 60 L196 70" stroke="#ff5a5a" stroke-width="5" fill="none"/>
    <path d="M158 66 L164 80 L172 64" stroke="#fff7e0" stroke-width="5" fill="none"/>
    <path d="M84 120 l14 8 M92 92 l14 6" stroke="#ffd76a" stroke-width="6" stroke-linecap="round"/>`),
  knight: () => wrap(`
    <path d="M62 196 L66 104 L134 104 L138 196 Z" fill="#3d4466"/>
    <path d="M66 104 L100 84 L134 104 L130 196 L70 196 Z" fill="#525d8a"/>
    <path d="M66 60 Q66 16 100 16 Q134 16 134 60 L134 92 L66 92 Z" fill="#6b76a3"/>
    <path d="M100 16 Q124 -6 152 8 Q128 22 118 44 Z" fill="#ff5a5a"/>
    <rect x="76" y="56" width="48" height="10" rx="5" fill="#0e0a1e"/>
    <circle cx="90" cy="61" r="4" fill="#7dd7ff"/><circle cx="110" cy="61" r="4" fill="#7dd7ff"/>
    <path d="M84 92 L116 92 L108 108 L92 108 Z" fill="#39406b"/>
    <circle cx="100" cy="140" r="19" fill="#ffd76a"/><path d="M100 121 A19 19 0 0 1 100 159 A14 19 0 0 0 100 121" fill="#2b3a8f"/>
    <path d="M138 96 L186 40 L196 50 L152 122 Z" fill="#dfe8ff"/>
    <path d="M60 104 L18 140 L34 178 L66 150 Z" fill="#39406b" stroke="#ffd76a" stroke-width="4"/>`),
  witch: () => wrap(`
    <path d="M58 196 L74 104 L126 104 L142 196 Z" fill="#4d1f5e"/>
    <path d="M74 104 L100 88 L126 104 L134 196 L66 196 Z" fill="#67307a"/>
    <circle cx="100" cy="70" r="27" fill="#e8d8c8"/>
    <path d="M44 58 L156 58 L118 44 L132 6 L84 40 Z" fill="#241a3d"/>
    <path d="M44 58 L156 58 L150 70 L50 70 Z" fill="#ffb340"/>
    ${eyes(89, 70, 111, '#b45cff', 6)}
    <path d="M88 88 Q100 94 114 86" stroke="#7a3a5e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M126 104 L172 60" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/>
    <circle cx="176" cy="54" r="15" fill="#b45cff"/><circle cx="170" cy="48" r="5" fill="#e8ccff"/>
    <path d="M74 120 Q44 132 38 162" stroke="#67307a" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="168" r="11" fill="#e8d8c8"/>`),
  shard: () => wrap(`
    <path d="M100 8 L146 84 L122 188 L78 188 L54 84 Z" fill="#1c1440"/>
    <path d="M100 8 L146 84 L100 118 Z" fill="#37275e"/>
    <path d="M100 8 L54 84 L100 118 Z" fill="#241a4d"/>
    <circle cx="100" cy="92" r="21" fill="#ffd76a"/>
    <path d="M100 71 A21 21 0 0 1 100 113 A15 21 0 0 0 100 71" fill="#0e0a1e"/>
    ${eyes(84, 140, 116, '#7dd7ff', 6)}
    <path d="M54 84 L18 130 M146 84 L182 130" stroke="#4a3678" stroke-width="10" stroke-linecap="round"/>`),
  vespera: () => wrap(`
    <path d="M100 196 L58 96 L74 44 L126 44 L142 96 Z" fill="#160f2e"/>
    <path d="M58 96 L8 150 L44 168 L74 118 Z" fill="#241447"/>
    <path d="M142 96 L192 150 L156 168 L126 118 Z" fill="#241447"/>
    <circle cx="100" cy="66" r="34" fill="#f0e2d4"/>
    <path d="M64 58 Q58 10 100 6 Q142 10 136 58 Q128 30 100 28 Q72 30 64 58" fill="#0e0a1e"/>
    <path d="M66 34 Q40 0 14 10 Q38 26 52 52 Z" fill="#ffd76a"/>
    <path d="M134 34 Q160 0 186 10 Q162 26 148 52 Z" fill="#b8c8ff"/>
    ${eyes(86, 66, 114, '#ff5a5a', 7)}
    <path d="M88 88 Q100 94 112 88" stroke="#7a2e4d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="136" r="27" fill="#ffd76a" stroke="#fff3c4" stroke-width="4"/>
    <path d="M100 109 A27 27 0 0 1 100 163 A20 27 0 0 0 100 109" fill="#0e0a1e"/>
    <path d="M44 168 l-10 22 M156 168 l10 22" stroke="#f0e2d4" stroke-width="8" stroke-linecap="round"/>
    <circle cx="30" cy="196" r="6" fill="#ffd76a"/><circle cx="170" cy="196" r="6" fill="#b8c8ff"/>`),
};

export function enemyArt(kind) {
  return (ART[kind] || ART.shard)();
}

const ICON_PATHS = {
  blade: 'M20 84 L74 14 L84 24 L34 88 Z M18 70 L34 86',
  shield: 'M50 10 L84 22 L84 52 Q84 80 50 92 Q16 80 16 52 L16 22 Z',
  boot: 'M36 10 L60 10 L60 54 L88 70 L88 88 L30 88 L30 66 L36 58 Z',
  fist: 'M28 44 Q28 20 48 20 L72 20 Q86 20 86 40 L86 66 Q86 88 62 88 L44 88 Q28 88 28 68 Z',
  fang: 'M34 12 Q66 30 62 88 Q44 52 34 12 M66 12 Q84 34 76 70',
  wall: 'M14 30 L86 30 L86 84 L14 84 Z M14 56 L86 56 M38 30 L38 56 M64 56 L64 84',
  twin: 'M28 88 L66 14 M72 88 L34 14',
  flame: 'M50 6 Q78 36 74 62 Q70 88 50 88 Q30 88 26 62 Q24 40 40 24 Q42 40 50 44 Q48 24 50 6',
  snow: 'M50 8 L50 92 M16 28 L84 72 M84 28 L16 72',
  hand: 'M34 88 L34 38 M50 88 L50 22 M66 88 L66 30 M80 88 L80 48',
  veil: 'M50 8 Q86 30 82 88 L18 88 Q14 30 50 8',
  sun: 'M50 28 A22 22 0 1 1 49 28 M50 6 L50 18 M50 82 L50 94 M6 50 L18 50 M82 50 L94 50',
  owl: 'M24 30 Q50 10 76 30 L76 66 Q76 90 50 90 Q24 90 24 66 Z M38 46 a6 6 0 1 0 1 0 M62 46 a6 6 0 1 0 1 0',
  axe: 'M44 92 L60 30 M60 14 Q92 26 84 58 Q66 44 54 48 Z',
  salt: 'M30 78 L44 30 L58 62 L70 22 L82 78 Z',
  eclipse: 'M50 18 A32 32 0 1 0 50 82 A32 32 0 1 1 50 18',
  mirror: 'M50 12 A30 34 0 1 0 50 80 A30 34 0 1 1 50 12 M50 80 L50 94',
  fan: 'M50 88 L14 30 Q50 8 86 30 Z M50 88 L30 22 M50 88 L50 16 M50 88 L70 22',
  drop: 'M50 8 Q78 44 78 64 A28 28 0 1 1 22 64 Q22 44 50 8',
  paint: 'M22 78 Q50 12 78 78 M30 62 Q50 34 70 62',
  skin: 'M28 88 Q20 40 50 12 Q80 40 72 88 Z',
  bell: 'M50 14 Q76 30 76 62 L86 80 L14 80 L24 62 Q24 30 50 14 M42 90 a8 8 0 0 0 16 0',
  storm: 'M28 20 L72 20 L48 52 L76 52 L34 92 L44 60 L20 60 Z',
  breath: 'M14 38 Q50 18 86 38 M20 60 Q50 44 80 60 M30 80 Q50 70 70 80',
  spark: 'M54 6 L24 56 L46 56 L38 94 L78 40 L54 40 Z',
  anchor: 'M50 12 L50 78 M28 34 L72 34 M18 62 Q22 88 50 88 Q78 88 82 62',
  solstice: 'M50 6 L58 38 L90 30 L66 52 L90 74 L58 66 L50 94 L42 66 L10 74 L34 52 L10 30 L42 38 Z',
  moons: 'M38 16 A34 34 0 1 0 38 84 A27 34 0 1 1 38 16 M72 22 A26 26 0 1 0 72 78 A20 26 0 1 1 72 22',
  rock: 'M20 82 L34 30 L62 14 L86 44 L78 82 Z',
  heart: 'M50 88 Q12 58 16 32 Q20 12 42 18 Q50 22 50 32 Q50 22 58 18 Q80 12 84 32 Q88 58 50 88',
  scythe: 'M30 92 Q36 44 70 16 M70 16 Q44 18 26 40 Q52 34 70 16',
  wheel: 'M50 14 A36 36 0 1 0 50 86 A36 36 0 1 1 50 14 M50 14 L50 86 M14 50 L86 50',
  hammer: 'M40 92 L58 44 M34 18 L78 8 L86 36 L42 46 Z',
  dial: 'M50 12 A38 38 0 1 0 50 88 A38 38 0 1 1 50 12 M50 50 L50 26 M50 50 L68 60',
  coin: 'M50 14 A36 36 0 1 0 50 86 A36 36 0 1 1 50 14 M50 30 L50 70',
  banner: 'M28 92 L28 10 M28 14 L82 26 L28 44',
  purse: 'M36 30 L64 30 L78 52 Q86 88 50 88 Q14 88 22 52 Z',
  cloak: 'M50 10 Q84 34 78 90 L22 90 Q16 34 50 10',
  flask: 'M42 10 L58 10 L58 34 L78 66 Q84 90 50 90 Q16 90 22 66 L42 34 Z',
};

export function iconArt(name, color = '#fff7e0') {
  const path = ICON_PATHS[name] || ICON_PATHS.sun;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="${path}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function backdropArt(phase) {
  const day = phase === 'day';
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${day ? '#ff9a3c' : '#131a4d'}"/>
        <stop offset="0.55" stop-color="${day ? '#ffd76a' : '#2b2a72'}"/>
        <stop offset="1" stop-color="${day ? '#7a3a6e' : '#0b0f33'}"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${day
      ? '<circle cx="1050" cy="130" r="86" fill="#fff3c4"/><circle cx="1050" cy="130" r="118" fill="#ffd76a" opacity="0.35"/>'
      : '<circle cx="1050" cy="130" r="78" fill="#e8ecff"/><circle cx="1018" cy="112" r="66" fill="#232a6e"/><circle cx="180" cy="90" r="4" fill="#fff"/><circle cx="420" cy="60" r="3" fill="#fff"/><circle cx="700" cy="110" r="4" fill="#fff"/><circle cx="900" cy="60" r="3" fill="#fff"/><circle cx="120" cy="210" r="3" fill="#fff"/><circle cx="560" cy="170" r="3" fill="#fff"/>'}
    <path d="M0 470 L220 350 L420 450 L640 330 L880 460 L1080 360 L1280 450 L1280 720 L0 720 Z" fill="${day ? '#8a4a63' : '#1c1c4d'}" opacity="0.85"/>
    <path d="M0 560 Q320 480 640 545 Q960 610 1280 535 L1280 720 L0 720 Z" fill="${day ? '#c96f3f' : '#14143d'}"/>
    <path d="M0 640 Q360 585 720 632 Q1020 668 1280 622 L1280 720 L0 720 Z" fill="${day ? '#e89a52' : '#0d0d2e'}"/>
    <path d="M120 640 l14 -44 l10 44 M1130 620 l12 -38 l10 38" stroke="${day ? '#7a3a2a' : '#2b3a8f'}" stroke-width="7" fill="none"/>
  </svg>`;
}
