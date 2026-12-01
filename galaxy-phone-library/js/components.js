// Reusable UI components for GalaxyDex
import { store, showToast } from './store.js';
import { renderPhoneIllustration } from './phone-art.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPhoneCard(phone) {
  const isCompared = store.compareIds.includes(phone.id);
  const isFav = store.isFavorite(phone.id);
  const shortChip = phone.chip.replace(/\s*\([^)]*\)/g, '').replace('Snapdragon ', 'SD ').replace('MediaTek ', '');

  return `
    <article class="phone-card" data-phone-id="${escapeHtml(phone.id)}">
      <div class="card-top-bar">
        <button type="button" class="compare-check ${isCompared ? 'checked' : ''}" data-compare-toggle="${escapeHtml(phone.id)}" aria-pressed="${isCompared}">
          <span>${isCompared ? '✓ Đã chọn' : '+ So sánh'}</span>
        </button>
        <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav-toggle="${escapeHtml(phone.id)}" title="${isFav ? 'Bỏ khỏi yêu thích' : 'Lưu yêu thích'}" aria-label="Lưu yêu thích">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>

      <a href="#/dien-thoai/${escapeHtml(phone.id)}" class="card-art" aria-label="Xem ${escapeHtml(phone.name)}">
        ${renderPhoneIllustration(phone, { colorIndex: 0, view: 'dual' })}
      </a>

      <div class="card-brand-year">
        <span>${escapeHtml(phone.brand)}</span>
        <span>${phone.year} • ${escapeHtml(phone.os)}</span>
      </div>

      <h3 class="card-title">
        <a href="#/dien-thoai/${escapeHtml(phone.id)}">${escapeHtml(phone.name)}</a>
      </h3>

      <div class="card-specs">
        <div class="card-spec-item" title="${escapeHtml(phone.display.type)}">📱 ${escapeHtml(phone.display.sizeText)} ${phone.display.refreshRate}Hz</div>
        <div class="card-spec-item" title="${escapeHtml(phone.chip)}">⚡ ${escapeHtml(shortChip)}</div>
        <div class="card-spec-item" title="${escapeHtml(phone.camera.main)}">📷 ${phone.camera.mainMP}MP</div>
        <div class="card-spec-item">🔋 ${phone.battery} mAh</div>
      </div>

      <div class="card-footer">
        <span class="pill">${phone.weight}g</span>
        <a href="#/dien-thoai/${escapeHtml(phone.id)}" class="btn btn-secondary btn-sm">Xem chi tiết</a>
      </div>
    </article>
  `;
}

export function renderRadarChart(scores, accentHex = '#2563eb') {
  const axes = [
    { key: 'camera', label: 'Camera' },
    { key: 'battery', label: 'Pin' },
    { key: 'performance', label: 'Hiệu năng' },
    { key: 'display', label: 'Màn hình' },
    { key: 'design', label: 'Thiết kế' }
  ];

  const cx = 150;
  const cy = 142;
  const maxR = 92;
  const levels = [25, 50, 75, 100];

  const pointAt = (index, value) => {
    const angle = (-Math.PI / 2) + (index * (2 * Math.PI)) / axes.length;
    const r = (value / 100) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const ringPolygons = levels.map((lvl) => {
    const pts = axes.map((_, i) => pointAt(i, lvl).map((n) => n.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="var(--border-strong)" stroke-width="1"/>`;
  }).join('');

  const axisLines = axes.map((_, i) => {
    const [x, y] = pointAt(i, 100);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1"/>`;
  }).join('');

  const dataPts = axes.map((a, i) => pointAt(i, scores[a.key] || 0));
  const dataPolygon = dataPts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

  const dots = dataPts.map(([x, y]) => `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${accentHex}" stroke="var(--bg-elevated)" stroke-width="1.8"/>
  `).join('');

  const labels = axes.map((a, i) => {
    const [x, y] = pointAt(i, 122);
    const val = scores[a.key] || 0;
    return `
      <text x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${a.label}</text>
      <text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="middle" fill="${accentHex}" font-size="11" font-weight="700" font-family="Space Grotesk, sans-serif">${val}/100</text>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 300 284" style="width:100%;max-width:300px;height:auto;" role="img" aria-label="Biểu đồ radar đánh giá 5 tiêu chí">
      ${ringPolygons}
      ${axisLines}
      <polygon points="${dataPolygon}" fill="${accentHex}" fill-opacity="0.2" stroke="${accentHex}" stroke-width="2.4"/>
      ${dots}
      ${labels}
    </svg>
  `;
}

export function bindCardActions(container) {
  if (!container || container._cardBound) return;
  container._cardBound = true;

  container.addEventListener('click', (e) => {
    const compareBtn = e.target.closest('[data-compare-toggle]');
    if (compareBtn) {
      e.preventDefault();
      const id = compareBtn.getAttribute('data-compare-toggle');
      const phone = store.getPhone(id);
      const res = store.toggleCompare(id);
      if (res.limitReached) {
        showToast('Chỉ chọn tối đa 3 máy để so sánh cùng lúc.');
        return;
      }
      showToast(res.added ? `Đã thêm ${phone?.name} vào so sánh` : `Đã bỏ ${phone?.name} khỏi so sánh`);
      return;
    }

    const favBtn = e.target.closest('[data-fav-toggle]');
    if (favBtn) {
      e.preventDefault();
      const id = favBtn.getAttribute('data-fav-toggle');
      const phone = store.getPhone(id);
      const active = store.toggleFavorite(id);
      showToast(active ? `Đã lưu ${phone?.name} vào danh sách xem sau` : `Đã xóa ${phone?.name} khỏi yêu thích`);
    }
  });
}

export function syncGlobalUI(currentPath) {
  // Update nav active states
  document.querySelectorAll('.nav-link[data-route]').forEach((el) => {
    const route = el.getAttribute('data-route');
    const isMatch = route === '/' ? currentPath === '/' : currentPath.startsWith(route);
    el.classList.toggle('active', isMatch);
  });

  // Update theme toggle label
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    themeBtn.innerHTML = store.theme === 'dark' ? '☀️ Sáng' : '🌙 Tối';
  }

  // Update saved badge
  const savedBadge = document.getElementById('savedCountBadge');
  if (savedBadge) {
    savedBadge.textContent = store.favorites.length;
  }

  // Update all card toggle states currently in DOM
  document.querySelectorAll('[data-compare-toggle]').forEach((btn) => {
    const id = btn.getAttribute('data-compare-toggle');
    const checked = store.compareIds.includes(id);
    btn.classList.toggle('checked', checked);
    btn.setAttribute('aria-pressed', String(checked));
    btn.innerHTML = `<span>${checked ? '✓ Đã chọn' : '+ So sánh'}</span>`;
  });

  document.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
    const id = btn.getAttribute('data-fav-toggle');
    const fav = store.isFavorite(id);
    btn.classList.toggle('active', fav);
    btn.textContent = fav ? '♥' : '♡';
  });

  // Floating Compare Dock
  const dock = document.getElementById('floatingCompareDock');
  const dockChips = document.getElementById('compareDockChips');
  const dockBtn = document.getElementById('compareDockGoBtn');
  if (dock && dockChips && dockBtn) {
    const hideOnComparePage = currentPath.startsWith('/so-sanh');
    if (store.compareIds.length > 0 && !hideOnComparePage) {
      dock.classList.add('visible');
      dockChips.innerHTML = store.compareIds.map((id) => {
        const p = store.getPhone(id);
        if (!p) return '';
        return `
          <span class="dock-chip">
            ${escapeHtml(p.name)}
            <button type="button" data-remove-dock="${escapeHtml(id)}" aria-label="Bỏ ${escapeHtml(p.name)}" style="border:none;background:none;padding:0 2px;font-weight:700;color:var(--text-muted)">×</button>
          </span>
        `;
      }).join('');
      dockBtn.textContent = `So sánh ngay (${store.compareIds.length})`;
    } else {
      dock.classList.remove('visible');
    }
  }

  // Render Saved & Recent Drawer if open
  renderSavedDrawerContent();
}

export function renderSavedDrawerContent() {
  const favBox = document.getElementById('drawerFavList');
  const recentBox = document.getElementById('drawerRecentList');
  if (!favBox || !recentBox || !store.data) return;

  if (store.favorites.length === 0) {
    favBox.innerHTML = `<p style="color:var(--text-muted);font-size:0.88rem">Chưa có máy nào được lưu. Bấm biểu tượng ♡ trên thẻ máy để xem sau.</p>`;
  } else {
    favBox.innerHTML = store.favorites.map((id) => {
      const p = store.getPhone(id);
      if (!p) return '';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">
          <a href="#/dien-thoai/${escapeHtml(p.id)}" data-close-drawer style="font-weight:600;font-size:0.9rem">${escapeHtml(p.name)} <span style="display:block;font-size:0.78rem;color:var(--text-muted)">${escapeHtml(p.brand)} • ${p.battery}mAh</span></a>
          <button type="button" class="btn btn-ghost btn-sm" data-fav-toggle="${escapeHtml(p.id)}">Xóa</button>
        </div>
      `;
    }).join('');
  }

  if (store.recentIds.length === 0) {
    recentBox.innerHTML = `<p style="color:var(--text-muted);font-size:0.88rem">Bạn chưa xem chi tiết chiếc máy nào gần đây.</p>`;
  } else {
    recentBox.innerHTML = store.recentIds.map((id) => {
      const p = store.getPhone(id);
      if (!p) return '';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
          <a href="#/dien-thoai/${escapeHtml(p.id)}" data-close-drawer style="font-weight:600;font-size:0.88rem">${escapeHtml(p.name)}</a>
          <span class="pill">${p.year}</span>
        </div>
      `;
    }).join('');
  }
}
