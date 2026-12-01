// Bespoke studio-lit SVG hardware artwork generator for GalaxyDex
// Renders accurate front/back silhouettes, camera islands, screen cutouts, and dynamic colorways.

let artUidCounter = 0;

function nextArtUid(prefix = 'g') {
  artUidCounter += 1;
  return `${prefix}-${artUidCounter}`;
}

function mixHex(hex, targetHex, weight) {
  const parse = (h) => {
    const clean = (h || '#4f6fe8').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hex);
  const [r2, g2, b2] = parse(targetHex);
  const r = Math.round(r1 * (1 - weight) + r2 * weight);
  const g = Math.round(g1 * (1 - weight) + g2 * weight);
  const b = Math.round(b1 * (1 - weight) + b2 * weight);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function renderCameraIsland(layout, x, y, w, uid, primaryHex) {
  const lensRing = (cx, cy, r, glassColor = '#0c1324') => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#171a21" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="${glassColor}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="#05070d"/>
    <circle cx="${cx - r * 0.22}" cy="${cy - r * 0.24}" r="${r * 0.16}" fill="rgba(165,205,255,0.55)"/>
  `;

  switch (layout) {
    case 's-ultra-rings': {
      const lx = x + w * 0.22;
      const ly = y + 26;
      return `
        ${lensRing(lx, ly, 12.5)}
        ${lensRing(lx, ly + 29, 12.5)}
        ${lensRing(lx, ly + 58, 12.5)}
        ${lensRing(lx + 27, ly + 15, 8.5)}
        <circle cx="${lx + 27}" cy="${ly + 36}" r="4" fill="#f7eed7" opacity="0.9"/>
        ${lensRing(lx + 27, ly + 52, 7.5)}
      `;
    }
    case 'iphone-pro-triangle': {
      const ix = x + 12;
      const iy = y + 12;
      return `
        <rect x="${ix}" y="${iy}" width="64" height="64" rx="17" fill="${mixHex(primaryHex, '#111827', 0.25)}" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
        ${lensRing(ix + 19, iy + 19, 11.5)}
        ${lensRing(ix + 19, iy + 45, 11.5)}
        ${lensRing(ix + 45, iy + 32, 11.5)}
        <circle cx="${ix + 45}" cy="${iy + 14}" r="3.5" fill="#fff3d6"/>
        <circle cx="${ix + 45}" cy="${iy + 50}" r="4.5" fill="#181b22"/>
      `;
    }
    case 'iphone-vertical': {
      const ix = x + 14;
      const iy = y + 14;
      return `
        <rect x="${ix}" y="${iy}" width="32" height="58" rx="16" fill="${mixHex(primaryHex, '#0f172a', 0.25)}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        ${lensRing(ix + 16, iy + 16, 11)}
        ${lensRing(ix + 16, iy + 42, 11)}
        <circle cx="${ix + 42}" cy="${iy + 29}" r="4" fill="#fff3d6"/>
      `;
    }
    case 'xiaomi-leica-circle': {
      const cx = x + w * 0.5;
      const cy = y + 52;
      return `
        <circle cx="${cx}" cy="${cy}" r="37" fill="#12141a" stroke="${mixHex(primaryHex, '#d4af37', 0.35)}" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="31" fill="#181b24" stroke="rgba(255,255,255,0.12)" stroke-width="0.8"/>
        ${lensRing(cx - 13, cy - 11, 10.5)}
        ${lensRing(cx + 13, cy - 11, 10.5)}
        ${lensRing(cx - 13, cy + 13, 10.5)}
        ${lensRing(cx + 13, cy + 13, 9.5)}
        <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-size="5.5" font-family="sans-serif" font-weight="700" letter-spacing="0.8">LEICA</text>
      `;
    }
    case 'xiaomi-square': {
      const ix = x + 13;
      const iy = y + 13;
      return `
        <rect x="${ix}" y="${iy}" width="56" height="56" rx="15" fill="#14161c" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
        ${lensRing(ix + 16, iy + 16, 10)}
        ${lensRing(ix + 40, iy + 16, 10)}
        ${lensRing(ix + 16, iy + 40, 10)}
        <circle cx="${ix + 40}" cy="${iy + 40}" r="4" fill="#fff1d6"/>
      `;
    }
    case 'oppo-cosmos-ring': {
      const cx = x + w * 0.5;
      const cy = y + 50;
      return `
        <circle cx="${cx}" cy="${cy}" r="34" fill="#161922" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy}" r="28" fill="#10131b"/>
        ${lensRing(cx, cy - 14, 9.5)}
        ${lensRing(cx - 14, cy + 8, 9.5)}
        ${lensRing(cx + 14, cy + 8, 9.5)}
        <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="6" font-family="sans-serif" font-weight="700">H</text>
      `;
    }
    case 'pixel-visor': {
      const vx = x + 10;
      const vy = y + 22;
      return `
        <rect x="${vx}" y="${vy}" width="${w - 20}" height="32" rx="16" fill="#16181f" stroke="rgba(255,255,255,0.25)" stroke-width="1.2"/>
        <rect x="${vx + 6}" y="${vy + 5}" width="${w - 48}" height="22" rx="11" fill="#090b10"/>
        ${lensRing(vx + 20, vy + 16, 8)}
        ${lensRing(vx + 42, vy + 16, 8)}
        ${lensRing(vx + 64, vy + 16, 7.5)}
        <circle cx="${vx + w - 30}" cy="${vy + 16}" r="4" fill="#fff2d6"/>
      `;
    }
    case 'sony-vertical': {
      const ix = x + 14;
      const iy = y + 14;
      return `
        <rect x="${ix}" y="${iy}" width="24" height="72" rx="12" fill="#13151b" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
        ${lensRing(ix + 12, iy + 14, 8)}
        ${lensRing(ix + 12, iy + 36, 8)}
        ${lensRing(ix + 12, iy + 58, 8)}
      `;
    }
    default: {
      // pill-vertical
      const ix = x + 14;
      const iy = y + 14;
      return `
        <rect x="${ix}" y="${iy}" width="28" height="74" rx="14" fill="rgba(16,20,30,0.68)" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
        ${lensRing(ix + 14, iy + 15, 9.5)}
        ${lensRing(ix + 14, iy + 38, 9.5)}
        ${lensRing(ix + 14, iy + 61, 9.5)}
        <circle cx="${ix + 38}" cy="${iy + 26}" r="3.6" fill="#fff2d6"/>
      `;
    }
  }
}

function renderScreenCutout(screenStyle, cx, y) {
  if (screenStyle === 'dynamic-island') {
    return `<rect x="${cx - 18}" y="${y + 9}" width="36" height="10" rx="5" fill="#05060a"/>`;
  }
  if (screenStyle === 'bezel-clean') {
    return '';
  }
  return `<circle cx="${cx}" cy="${y + 13}" r="4.2" fill="#05060a"/>`;
}

function renderPhoneBodyBack(phone, color, x, y, w, h, uid) {
  const c1 = color.hex;
  const c2 = color.secondary || mixHex(c1, '#ffffff', 0.35);
  const gradId = `${uid}-back`;
  const frameGrad = `${uid}-frame`;
  const rx = phone.foldable ? 14 : 22;

  return `
    <defs>
      <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c2}"/>
        <stop offset="52%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${mixHex(c1, '#090d16', 0.25)}"/>
      </linearGradient>
      <linearGradient id="${frameGrad}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${mixHex(c1, '#ffffff', 0.45)}"/>
        <stop offset="50%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${mixHex(c1, '#000000', 0.3)}"/>
      </linearGradient>
    </defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${gradId})" stroke="url(#${frameGrad})" stroke-width="3.5"/>
    <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${rx - 2}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
    ${renderCameraIsland(phone.cameraLayout, x, y, w, uid, c1)}
    <text x="${x + w / 2}" y="${y + h - 24}" text-anchor="middle" fill="rgba(255,255,255,0.48)" font-size="8.5" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" letter-spacing="1.8">${phone.brand.toUpperCase()}</text>
  `;
}

function renderPhoneBodyFront(phone, color, x, y, w, h, uid) {
  const c1 = color.hex;
  const c2 = color.secondary || mixHex(c1, '#ffffff', 0.45);
  const wpId = `${uid}-wp`;
  const glowId = `${uid}-glow`;
  const rx = phone.foldable ? 14 : 22;
  const bezel = phone.screenStyle === 'bezel-clean' ? 7 : 5;
  const topBezel = phone.screenStyle === 'bezel-clean' ? 12 : 5;

  return `
    <defs>
      <linearGradient id="${wpId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b1120"/>
        <stop offset="50%" stop-color="${mixHex(c1, '#0f172a', 0.55)}"/>
        <stop offset="100%" stop-color="#080c17"/>
      </linearGradient>
      <radialGradient id="${glowId}" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="${c2}" stop-opacity="0.9"/>
        <stop offset="50%" stop-color="${c1}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0b1120" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#11141c" stroke="${mixHex(c1, '#94a3b8', 0.35)}" stroke-width="3.2"/>
    <rect x="${x + bezel}" y="${y + topBezel}" width="${w - bezel * 2}" height="${h - topBezel - bezel}" rx="${rx - 4}" fill="url(#${wpId})"/>
    <rect x="${x + bezel}" y="${y + topBezel}" width="${w - bezel * 2}" height="${h - topBezel - bezel}" rx="${rx - 4}" fill="url(#${glowId})"/>
    <!-- Minimalist Galaxy orbital rings -->
    <ellipse cx="${x + w * 0.5}" cy="${y + h * 0.48}" rx="${w * 0.36}" ry="${w * 0.16}" transform="rotate(-24 ${x + w * 0.5} ${y + h * 0.48})" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
    <ellipse cx="${x + w * 0.5}" cy="${y + h * 0.48}" rx="${w * 0.25}" ry="${w * 0.36}" transform="rotate(18 ${x + w * 0.5} ${y + h * 0.48})" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
    <circle cx="${x + w * 0.5}" cy="${y + h * 0.48}" r="${w * 0.12}" fill="rgba(255,255,255,0.16)"/>
    <!-- Subtle lockscreen time -->
    <text x="${x + w / 2}" y="${y + 44}" text-anchor="middle" fill="rgba(255,255,255,0.86)" font-size="14" font-family="Space Grotesk, sans-serif" font-weight="600">10:08</text>
    <rect x="${x + w / 2 - 20}" y="${y + h - 14}" width="40" height="2.6" rx="1.3" fill="rgba(255,255,255,0.48)"/>
    ${renderScreenCutout(phone.screenStyle, x + w / 2, y + topBezel - 4)}
  `;
}

export function renderPhoneIllustration(phone, options = {}) {
  const {
    colorIndex = 0,
    view = 'dual', // 'dual' | 'back' | 'front'
    className = 'phone-svg'
  } = options;

  const color = (phone.colors && phone.colors[colorIndex]) || { name: 'Default', hex: '#3b82f6', secondary: '#93c5fd' };
  const uid = nextArtUid('art');

  if (phone.foldable && view === 'dual') {
    const w = 136;
    const h = 236;
    return `
      <svg class="${className}" viewBox="0 0 320 260" role="img" aria-label="${phone.name} - ${color.name}">
        <ellipse cx="160" cy="248" rx="115" ry="7" fill="rgba(15,23,42,0.14)"/>
        <!-- Folded back -->
        ${renderPhoneBodyBack(phone, color, 26, 14, 96, 224, uid + 'b')}
        <!-- Unfolded inner screen -->
        <rect x="134" y="14" width="160" height="224" rx="14" fill="#11141c" stroke="${mixHex(color.hex, '#94a3b8', 0.35)}" stroke-width="3"/>
        <rect x="140" y="20" width="148" height="212" rx="10" fill="#0b1120"/>
        <ellipse cx="214" cy="126" rx="54" ry="26" transform="rotate(-18 214 126)" fill="none" stroke="${color.secondary}" stroke-opacity="0.45" stroke-width="1.4"/>
        <circle cx="214" cy="126" r="24" fill="${color.hex}" fill-opacity="0.35"/>
        <line x1="214" y1="20" x2="214" y2="232" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
        <text x="214" y="66" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-size="14" font-family="Space Grotesk, sans-serif" font-weight="600">7.6" Fold</text>
      </svg>
    `;
  }

  if (view === 'back') {
    return `
      <svg class="${className}" viewBox="0 0 220 260" role="img" aria-label="${phone.name} mặt lưng - ${color.name}">
        <ellipse cx="110" cy="248" rx="64" ry="7" fill="rgba(15,23,42,0.14)"/>
        ${renderPhoneBodyBack(phone, color, 52, 12, 116, 232, uid)}
      </svg>
    `;
  }

  if (view === 'front') {
    return `
      <svg class="${className}" viewBox="0 0 220 260" role="img" aria-label="${phone.name} màn hình - ${color.name}">
        <ellipse cx="110" cy="248" rx="64" ry="7" fill="rgba(15,23,42,0.14)"/>
        ${renderPhoneBodyFront(phone, color, 52, 12, 116, 232, uid)}
      </svg>
    `;
  }

  // Dual (Back + Front overlapping like official Galaxy showcase)
  return `
    <svg class="${className}" viewBox="0 0 280 260" role="img" aria-label="${phone.name} - ${color.name}">
      <ellipse cx="140" cy="248" rx="92" ry="7" fill="rgba(15,23,42,0.14)"/>
      ${renderPhoneBodyBack(phone, color, 34, 16, 112, 224, uid + 'b')}
      ${renderPhoneBodyFront(phone, color, 130, 12, 114, 228, uid + 'f')}
    </svg>
  `;
}

export function renderCameraSampleSvg(type, accentHex = '#2563eb') {
  const uid = nextArtUid('cam');
  if (type === 'night') {
    return `
      <svg viewBox="0 0 320 180" class="cam-sample-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#090d1a"/>
            <stop offset="65%" stop-color="#172554"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill="url(#${uid})"/>
        <circle cx="248" cy="46" r="16" fill="#fef08a" opacity="0.9"/>
        <rect x="24" y="88" width="38" height="92" fill="#1e293b"/>
        <rect x="70" y="64" width="46" height="116" fill="#0f172a"/>
        <rect x="128" y="96" width="52" height="84" fill="#1e293b"/>
        <rect x="192" y="72" width="42" height="108" fill="#0f172a"/>
        <circle cx="93" cy="84" r="3" fill="#38bdf8"/>
        <circle cx="93" cy="100" r="3" fill="#fbbf24"/>
        <circle cx="152" cy="118" r="3" fill="#38bdf8"/>
        <path d="M0 162 Q160 150 320 166 L320 180 L0 180 Z" fill="${accentHex}" opacity="0.25"/>
      </svg>
    `;
  }
  if (type === 'portrait') {
    return `
      <svg viewBox="0 0 320 180" class="cam-sample-svg" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="${accentHex}" stop-opacity="0.35"/>
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill="#1e293b"/>
        <rect width="320" height="180" fill="url(#${uid})"/>
        <circle cx="64" cy="48" r="24" fill="#fde68a" opacity="0.24"/>
        <circle cx="256" cy="64" r="30" fill="#93c5fd" opacity="0.2"/>
        <circle cx="220" cy="134" r="18" fill="#fca5a5" opacity="0.22"/>
        <circle cx="160" cy="76" r="26" fill="#e2e8f0" opacity="0.9"/>
        <path d="M112 180 C112 132 208 132 208 180 Z" fill="#cbd5e1" opacity="0.88"/>
      </svg>
    `;
  }
  // landscape / tele
  return `
    <svg viewBox="0 0 320 180" class="cam-sample-svg" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
          <stop offset="60%" stop-color="${accentHex}" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="#0f172a"/>
      <rect width="320" height="180" fill="url(#${uid})"/>
      <path d="M0 132 L78 76 L146 118 L224 58 L320 128 L320 180 L0 180 Z" fill="#1e293b"/>
      <path d="M0 150 L108 106 L196 144 L274 102 L320 136 L320 180 L0 180 Z" fill="#0f172a"/>
      <circle cx="242" cy="44" r="14" fill="#fef3c7" opacity="0.85"/>
    </svg>
  `;
}
