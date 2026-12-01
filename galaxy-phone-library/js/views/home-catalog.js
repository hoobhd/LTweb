// Home & Catalog (List + Filters + Sort) views
import { store, updatePageMeta } from '../store.js';
import { renderPhoneCard, escapeHtml } from '../components.js';
import { renderPhoneIllustration } from '../phone-art.js';

let featuredTimer = null;

export function cleanupHomeTimers() {
  if (featuredTimer) {
    clearInterval(featuredTimer);
    featuredTimer = null;
  }
}

export function renderHome(root) {
  cleanupHomeTimers();
  const { phones, brands, tips } = store.data;
  updatePageMeta('Thư viện điện thoại phong cách Galaxy', store.data.site.description);

  const featured = phones.filter((p) => p.featured);
  const newest = [...phones].sort((a, b) => b.year - a.year || b.scores.performance - a.scores.performance).slice(0, 7);
  const bestCam = [...phones].sort((a, b) => b.scores.camera - a.scores.camera).slice(0, 7);
  const bestBat = [...phones].sort((a, b) => b.battery - a.battery).slice(0, 7);
  const topPerf = [...phones].sort((a, b) => b.scores.performance - a.scores.performance).slice(0, 7);
  const compactPhones = phones.filter((p) => p.compact || p.weight <= 193).sort((a, b) => a.weight - b.weight);

  const renderFeaturedSlide = (phone) => `
    <div class="featured-slide">
      <div>
        <span class="pill pill-accent">✨ Nổi bật • ${escapeHtml(phone.brand)} • ${escapeHtml(phone.releaseDate)}</span>
        <h2 style="font-family:var(--font-display);font-size:clamp(1.5rem,3vw,2.2rem);margin:12px 0 8px;line-height:1.15">${escapeHtml(phone.name)}</h2>
        <p style="color:var(--text-muted);margin:0 0 12px">${escapeHtml(phone.tagline)}</p>
        <div class="featured-specs-row">
          <span class="pill">📱 ${escapeHtml(phone.display.sizeText)} ${phone.display.refreshRate}Hz</span>
          <span class="pill">⚡ ${escapeHtml(phone.chip.split(' (')[0])}</span>
          <span class="pill">📷 Chính ${phone.camera.mainMP}MP</span>
          <span class="pill">🔋 ${phone.battery} mAh</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <a href="#/dien-thoai/${escapeHtml(phone.id)}" class="btn btn-primary">Khám phá máy</a>
          <button type="button" class="btn btn-secondary" data-compare-toggle="${escapeHtml(phone.id)}">+ Thêm so sánh</button>
        </div>
      </div>
      <div class="featured-visual">
        ${renderPhoneIllustration(phone, { colorIndex: 0, view: 'dual' })}
      </div>
    </div>
  `;

  root.innerHTML = `
    <section class="hero-search-wrap container">
      <span class="hero-kicker">GalaxyDex • Thư viện điện thoại</span>
      <h1 class="hero-heading">Hiểu sâu từng chiếc máy trước khi chọn</h1>
      <p class="hero-desc">Không giỏ hàng, không ép giá — tập trung vào trải nghiệm thực tế, điểm mạnh/yếu và mức độ phù hợp với chính bạn.</p>

      <div class="search-box-lg">
        <form id="homeSearchForm" class="search-input-wrap" autocomplete="off">
          <span aria-hidden="true">🔍</span>
          <input id="homeSearchInput" type="search" placeholder="Tìm tên máy, hãng, chip hoặc nhu cầu (vd: S25 Ultra, iPhone 16, pin trâu...)" aria-label="Tìm kiếm điện thoại" />
          <button type="submit" class="btn btn-primary btn-sm">Tìm máy</button>
        </form>
        <div id="homeSearchDropdown" class="search-dropdown"></div>
        <div class="quick-chips">
          <a href="#/danh-sach?q=Ultra" class="chip-btn">Dòng Ultra</a>
          <a href="#/danh-sach?compact=1" class="chip-btn">Nhỏ gọn dưới 6.4"</a>
          <a href="#/danh-sach?battery=high" class="chip-btn">Pin trên 5000mAh</a>
          <a href="#/danh-sach?feature=foldable" class="chip-btn">Màn hình gập</a>
          <a href="#/trac-nghiem" class="chip-btn">✨ Trắc nghiệm chọn máy</a>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="featured-banner" id="featuredBanner">
        <div id="featuredSlideHost">${renderFeaturedSlide(featured[0])}</div>
        <div class="carousel-controls">
          <div class="carousel-dots" id="featuredDots">
            ${featured.map((_, idx) => `<button type="button" class="dot-btn ${idx === 0 ? 'active' : ''}" data-slide-dot="${idx}" aria-label="Máy nổi bật ${idx + 1}"></button>`).join('')}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" id="prevSlideBtn" class="icon-btn" aria-label="Máy trước">←</button>
            <button type="button" id="nextSlideBtn" class="icon-btn" aria-label="Máy tiếp theo">→</button>
          </div>
        </div>
      </div>
    </section>

    ${renderRowSection('Mới ra mắt', 'Những mẫu smartphone thế hệ mới đáng chú ý nhất', '#/danh-sach?sort=newest', newest)}
    ${renderRowSection('Camera tốt nhất', 'Xử lý ảnh tĩnh, chân dung và zoom quang học ấn tượng', '#/danh-sach?sort=camera', bestCam)}
    ${renderRowSection('Pin bền nhất', 'Dung lượng lớn và thời gian sử dụng thực tế dài ngày', '#/danh-sach?sort=battery', bestBat)}
    ${renderRowSection('Cấu hình mạnh', 'Sức mạnh xử lý dẫn đầu cho tác vụ nặng và gaming', '#/danh-sach?sort=performance', topPerf)}
    ${renderRowSection('Gọn nhẹ vừa tay', 'Dễ cầm nắm một tay dưới 6.4 inch hoặc dưới 195g', '#/danh-sach?compact=1', compactPhones)}

    <section class="section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">Khám phá theo hãng</h2>
          <p class="section-subtitle">Bấm vào hãng để lọc danh sách hoặc xem dòng thời gian phát triển</p>
        </div>
        <a href="#/hang" class="btn btn-ghost btn-sm">Xem dòng thời gian hãng →</a>
      </div>
      <div class="brand-grid">
        ${brands.map((b) => `
          <a href="#/danh-sach?brand=${escapeHtml(b.id)}" class="brand-tile">
            <span class="brand-mark" style="color:${escapeHtml(b.accent)}">${escapeHtml(b.name)}</span>
            <span style="font-size:0.78rem;color:var(--text-muted)">${phones.filter((p) => p.brandId === b.id).length} mẫu máy</span>
          </a>
        `).join('')}
      </div>
    </section>

    <section class="section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">Bạn cần gì ở chiếc máy mới?</h2>
          <p class="section-subtitle">Chọn nhanh theo mục đích sử dụng hoặc làm bài trắc nghiệm 5 câu</p>
        </div>
        <a href="#/trac-nghiem" class="btn btn-primary btn-sm">Làm trắc nghiệm tìm máy</a>
      </div>
      <div class="needs-grid">
        <a href="#/nhu-cau?focus=camera" class="need-card">
          <div class="need-icon">📷</div>
          <strong>Chụp ảnh đẹp</strong>
          <span style="font-size:0.86rem;color:var(--text-muted)">Cảm biến lớn, zoom tiềm vọng, chân dung tự nhiên và quay 4K ổn định.</span>
        </a>
        <a href="#/nhu-cau?focus=gaming" class="need-card">
          <div class="need-icon">🎮</div>
          <strong>Chơi game mạnh</strong>
          <span style="font-size:0.86rem;color:var(--text-muted)">Chip 3nm đầu bảng, tản nhiệt tốt và màn hình 120Hz mượt mà.</span>
        </a>
        <a href="#/nhu-cau?focus=battery" class="need-card">
          <div class="need-icon">🔋</div>
          <strong>Dùng bền & pin trâu</strong>
          <span style="font-size:0.86rem;color:var(--text-muted)">Pin 5000–6000mAh, kháng nước IP68/69 và cập nhật 5–7 năm.</span>
        </a>
        <a href="#/nhu-cau?focus=display" class="need-card">
          <div class="need-icon">✨</div>
          <strong>Màn hình đẹp</strong>
          <span style="font-size:0.86rem;color:var(--text-muted)">LTPO AMOLED siêu sáng, chống chói ngoài trời hoặc gập 7.6 inch.</span>
        </a>
      </div>
    </section>

    <section class="section container">
      <div class="quick-compare-card">
        <div class="section-header" style="margin-bottom:14px">
          <div>
            <h2 class="section-title">So sánh nhanh hai máy</h2>
            <p class="section-subtitle">Chọn 2 mẫu để đối chiếu nhanh ngay tại trang chủ</p>
          </div>
          <button type="button" id="openFullCompareFromHome" class="btn btn-primary btn-sm">Mở bảng chi tiết →</button>
        </div>
        <div class="quick-compare-selectors">
          <select id="qcSelectA" class="select-field" aria-label="Chọn máy thứ nhất">
            ${phones.map((p, i) => `<option value="${escapeHtml(p.id)}" ${i === 0 ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
          </select>
          <span style="font-weight:700;color:var(--text-muted);text-align:center">VS</span>
          <select id="qcSelectB" class="select-field" aria-label="Chọn máy thứ hai">
            ${phones.map((p, i) => `<option value="${escapeHtml(p.id)}" ${i === 1 ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
          </select>
        </div>
        <div id="quickComparePreview"></div>
      </div>
    </section>

    <section class="section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">Mẹo hiểu thông số nhanh</h2>
          <p class="section-subtitle">Kiến thức ngắn giúp bạn đọc bảng cấu hình không bị đánh lừa bởi con số</p>
        </div>
      </div>
      <div class="needs-grid">
        ${tips.map((t) => `
          <div class="spec-card">
            <span class="pill pill-accent">${escapeHtml(t.tag)}</span>
            <h3 style="margin:10px 0 6px">${escapeHtml(t.title)}</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--text-muted)">${escapeHtml(t.summary)}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  // Search autocomplete logic
  const searchInput = document.getElementById('homeSearchInput');
  const dropdown = document.getElementById('homeSearchDropdown');
  const searchForm = document.getElementById('homeSearchForm');

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      dropdown.classList.remove('open');
      dropdown.innerHTML = '';
      return;
    }
    const matches = phones.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.chip.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q)
    ).slice(0, 5);

    if (matches.length === 0) {
      dropdown.innerHTML = `<div class="search-result-item" style="color:var(--text-muted)">Không tìm thấy máy phù hợp với "${escapeHtml(q)}"</div>`;
    } else {
      dropdown.innerHTML = matches.map((p) => `
        <a href="#/dien-thoai/${escapeHtml(p.id)}" class="search-result-item">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted)">${escapeHtml(p.brand)} • ${escapeHtml(p.display.sizeText)} • ${p.battery}mAh</div>
          </div>
          <span class="pill">Xem →</span>
        </a>
      `).join('');
    }
    dropdown.classList.add('open');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box-lg')) {
      dropdown.classList.remove('open');
    }
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    window.location.hash = q ? `#/danh-sach?q=${encodeURIComponent(q)}` : '#/danh-sach';
  });

  // Featured Carousel Logic
  let slideIdx = 0;
  const host = document.getElementById('featuredSlideHost');
  const dotsWrap = document.getElementById('featuredDots');
  const setSlide = (nextIdx) => {
    slideIdx = (nextIdx + featured.length) % featured.length;
    host.innerHTML = renderFeaturedSlide(featured[slideIdx]);
    dotsWrap.querySelectorAll('.dot-btn').forEach((d, i) => d.classList.toggle('active', i === slideIdx));
  };

  document.getElementById('prevSlideBtn').addEventListener('click', () => setSlide(slideIdx - 1));
  document.getElementById('nextSlideBtn').addEventListener('click', () => setSlide(slideIdx + 1));
  dotsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-slide-dot]');
    if (btn) setSlide(Number(btn.dataset.slideDot));
  });

  featuredTimer = setInterval(() => setSlide(slideIdx + 1), 6500);
  const banner = document.getElementById('featuredBanner');
  banner.addEventListener('mouseenter', () => { clearInterval(featuredTimer); featuredTimer = null; });
  banner.addEventListener('mouseleave', () => {
    if (!featuredTimer) featuredTimer = setInterval(() => setSlide(slideIdx + 1), 6500);
  });

  // Quick Compare Preview
  const selA = document.getElementById('qcSelectA');
  const selB = document.getElementById('qcSelectB');
  const preview = document.getElementById('quickComparePreview');

  const updateQuickCompare = () => {
    const a = store.getPhone(selA.value);
    const b = store.getPhone(selB.value);
    if (!a || !b) return;
    const rows = [
      { label: 'Màn hình', va: `${a.display.sizeText} ${a.display.refreshRate}Hz • ${a.display.brightness} (${a.scores.display}/100)`, vb: `${b.display.sizeText} ${b.display.refreshRate}Hz • ${b.display.brightness} (${b.scores.display}/100)`, win: a.scores.display === b.scores.display ? 0 : (a.scores.display > b.scores.display ? 1 : 2) },
      { label: 'Pin & Sạc', va: `${a.battery}mAh (${a.fastCharge}W)`, vb: `${b.battery}mAh (${b.fastCharge}W)`, win: a.battery === b.battery ? 0 : (a.battery > b.battery ? 1 : 2) },
      { label: 'Camera', va: `Điểm ${a.scores.camera}/100`, vb: `Điểm ${b.scores.camera}/100`, win: a.scores.camera === b.scores.camera ? 0 : (a.scores.camera > b.scores.camera ? 1 : 2) },
      { label: 'Hiệu năng', va: `Điểm ${a.scores.performance}/100`, vb: `Điểm ${b.scores.performance}/100`, win: a.scores.performance === b.scores.performance ? 0 : (a.scores.performance > b.scores.performance ? 1 : 2) }
    ];
    preview.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table" style="min-width:420px">
          <tbody>
            ${rows.map((r) => `
              <tr>
                <th>${r.label}</th>
                <td class="${r.win === 1 ? 'win-cell' : ''}">${escapeHtml(r.va)} ${r.win === 1 ? '<span class="win-tag">Hơn</span>' : ''}</td>
                <td class="${r.win === 2 ? 'win-cell' : ''}">${escapeHtml(r.vb)} ${r.win === 2 ? '<span class="win-tag">Hơn</span>' : ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  };

  selA.addEventListener('change', updateQuickCompare);
  selB.addEventListener('change', updateQuickCompare);
  updateQuickCompare();

  document.getElementById('openFullCompareFromHome').addEventListener('click', () => {
    store.compareIds = [...new Set([selA.value, selB.value])];
    store.notify();
    window.location.hash = '#/so-sanh';
  });
}

function renderRowSection(title, subtitle, moreHref, list) {
  return `
    <section class="section container">
      <div class="section-header">
        <div>
          <h2 class="section-title">${escapeHtml(title)}</h2>
          <p class="section-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <a href="${moreHref}" class="btn btn-ghost btn-sm">Xem tất cả →</a>
      </div>
      <div class="h-scroll-row">
        ${list.map((p) => renderPhoneCard(p)).join('')}
      </div>
    </section>
  `;
}

export function renderCatalog(root, queryParams) {
  cleanupHomeTimers();
  const { phones, brands } = store.data;
  updatePageMeta('Danh sách điện thoại — Lọc & Tra cứu', 'Tra cứu và lọc điện thoại theo hãng, màn hình, RAM, bộ nhớ, dung lượng pin, camera và tính năng.');

  const state = {
    q: queryParams.get('q') || '',
    brands: queryParams.get('brand') ? [queryParams.get('brand')] : [],
    os: 'all',
    screen: queryParams.get('compact') ? 'compact' : 'all',
    ramMin: 0,
    storageMin: 0,
    battery: queryParams.get('battery') || 'all',
    cameraMin: 0,
    year: 'all',
    features: queryParams.get('feature') ? [queryParams.get('feature')] : [],
    sort: queryParams.get('sort') || 'newest'
  };

  root.innerHTML = `
    <section class="section container">
      <div class="section-header">
        <div>
          <h1 class="section-title">Thư viện điện thoại</h1>
          <p class="section-subtitle">Lọc chi tiết theo nhu cầu phần cứng, hệ điều hành và tính năng</p>
        </div>
        <button type="button" id="mobileFilterToggleBtn" class="btn btn-secondary btn-sm mobile-menu-btn">⚙️ Bộ lọc</button>
      </div>

      <div id="filterBackdrop" class="filter-backdrop"></div>

      <div class="catalog-layout">
        <aside id="catalogFilterPanel" class="filter-panel" aria-label="Bộ lọc điện thoại">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
            <strong style="font-family:var(--font-display)">Bộ lọc</strong>
            <div style="display:flex;gap:8px">
              <button type="button" id="resetFiltersBtn" class="btn btn-ghost btn-sm">Đặt lại</button>
              <button type="button" id="closeFilterDrawerBtn" class="btn btn-ghost btn-sm mobile-menu-btn">✕</button>
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Hãng sản xuất</div>
            <div class="filter-options" id="filterBrands">
              ${brands.map((b) => `
                <label class="filter-option-label">
                  <input type="checkbox" value="${escapeHtml(b.id)}" ${state.brands.includes(b.id) ? 'checked' : ''} />
                  <span>${escapeHtml(b.name)}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Hệ điều hành</div>
            <select id="filterOs" class="select-field" style="padding:7px 10px;font-size:0.85rem">
              <option value="all">Tất cả hệ điều hành</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
            </select>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Kích thước màn hình</div>
            <select id="filterScreen" class="select-field" style="padding:7px 10px;font-size:0.85rem">
              <option value="all" ${state.screen === 'all' ? 'selected' : ''}>Tất cả kích thước</option>
              <option value="compact" ${state.screen === 'compact' ? 'selected' : ''}>Nhỏ gọn (&lt; 6.4")</option>
              <option value="medium" ${state.screen === 'medium' ? 'selected' : ''}>Cân bằng (6.4" – 6.7")</option>
              <option value="large" ${state.screen === 'large' ? 'selected' : ''}>Màn lớn (&gt; 6.7")</option>
            </select>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">RAM & Bộ nhớ tối thiểu</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <select id="filterRam" class="select-field" style="padding:7px 8px;font-size:0.82rem">
                <option value="0">RAM bất kỳ</option>
                <option value="8">≥ 8 GB</option>
                <option value="12">≥ 12 GB</option>
                <option value="16">≥ 16 GB</option>
              </select>
              <select id="filterStorage" class="select-field" style="padding:7px 8px;font-size:0.82rem">
                <option value="0">ROM bất kỳ</option>
                <option value="256">≥ 256 GB</option>
                <option value="512">≥ 512 GB</option>
              </select>
            </div>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Dung lượng pin</div>
            <select id="filterBattery" class="select-field" style="padding:7px 10px;font-size:0.85rem">
              <option value="all" ${state.battery === 'all' ? 'selected' : ''}>Tất cả dung lượng</option>
              <option value="compact" ${state.battery === 'compact' ? 'selected' : ''}>Dưới 4500 mAh</option>
              <option value="mid" ${state.battery === 'mid' ? 'selected' : ''}>4500 – 5000 mAh</option>
              <option value="high" ${state.battery === 'high' ? 'selected' : ''}>Trên 5000 mAh</option>
            </select>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Độ phân giải camera chính</div>
            <select id="filterCamera" class="select-field" style="padding:7px 10px;font-size:0.85rem">
              <option value="0">Tất cả</option>
              <option value="48">Từ 48MP trở lên</option>
              <option value="50">Từ 50MP trở lên</option>
              <option value="200">200MP siêu phân giải</option>
            </select>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Năm ra mắt</div>
            <select id="filterYear" class="select-field" style="padding:7px 10px;font-size:0.85rem">
              <option value="all">Tất cả các năm</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>

          <div class="filter-group">
            <div class="filter-group-title">Tính năng đặc biệt</div>
            <div class="filter-options" id="filterFeatures">
              <label class="filter-option-label"><input type="checkbox" value="5g" ${state.features.includes('5g') ? 'checked' : ''} /> <span>Hỗ trợ 5G</span></label>
              <label class="filter-option-label"><input type="checkbox" value="wireless" ${state.features.includes('wireless') ? 'checked' : ''} /> <span>Sạc không dây</span></label>
              <label class="filter-option-label"><input type="checkbox" value="waterproof" ${state.features.includes('waterproof') ? 'checked' : ''} /> <span>Kháng nước IP68 / IP69</span></label>
              <label class="filter-option-label"><input type="checkbox" value="foldable" ${state.features.includes('foldable') ? 'checked' : ''} /> <span>Màn hình gập</span></label>
            </div>
          </div>
        </aside>

        <div>
          <div class="catalog-toolbar">
            <div class="search-input-wrap" style="flex:1;min-width:220px;box-shadow:none;padding:5px 12px">
              <span aria-hidden="true">🔍</span>
              <input id="catalogSearchInput" type="search" value="${escapeHtml(state.q)}" placeholder="Lọc theo tên máy, chip..." aria-label="Tìm trong danh sách" />
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span id="catalogCountLabel" style="font-size:0.86rem;color:var(--text-muted);font-weight:600"></span>
              <select id="catalogSortSelect" class="select-field" style="width:auto;padding:8px 12px;font-size:0.86rem" aria-label="Sắp xếp">
                <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Mới nhất</option>
                <option value="battery" ${state.sort === 'battery' ? 'selected' : ''}>Pin lớn nhất</option>
                <option value="camera" ${state.sort === 'camera' ? 'selected' : ''}>Camera cao nhất</option>
                <option value="performance" ${state.sort === 'performance' ? 'selected' : ''}>Hiệu năng mạnh nhất</option>
                <option value="az" ${state.sort === 'az' ? 'selected' : ''}>Tên A–Z</option>
              </select>
            </div>
          </div>

          <div id="catalogGrid" class="phones-grid"></div>
        </div>
      </div>
    </section>
  `;

  const panel = document.getElementById('catalogFilterPanel');
  const backdrop = document.getElementById('filterBackdrop');
  const toggleDrawer = (open) => {
    panel.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  };
  document.getElementById('mobileFilterToggleBtn').addEventListener('click', () => toggleDrawer(true));
  document.getElementById('closeFilterDrawerBtn').addEventListener('click', () => toggleDrawer(false));
  backdrop.addEventListener('click', () => toggleDrawer(false));

  const applyAndRender = () => {
    const qLower = state.q.trim().toLowerCase();
    let list = phones.filter((p) => {
      if (qLower) {
        const hay = `${p.name} ${p.brand} ${p.chip} ${p.tagline}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      if (state.brands.length > 0 && !state.brands.includes(p.brandId)) return false;
      if (state.os !== 'all' && p.os !== state.os) return false;
      if (state.screen === 'compact' && p.display.size >= 6.4) return false;
      if (state.screen === 'medium' && (p.display.size < 6.4 || p.display.size > 6.7)) return false;
      if (state.screen === 'large' && p.display.size <= 6.7) return false;
      if (state.ramMin > 0 && Math.max(...p.ram) < state.ramMin) return false;
      if (state.storageMin > 0 && Math.max(...p.storage) < state.storageMin) return false;
      if (state.battery === 'compact' && p.battery >= 4500) return false;
      if (state.battery === 'mid' && (p.battery < 4500 || p.battery > 5000)) return false;
      if (state.battery === 'high' && p.battery <= 5000) return false;
      if (state.cameraMin > 0 && p.camera.mainMP < state.cameraMin) return false;
      if (state.year !== 'all' && p.year !== Number(state.year)) return false;
      if (state.features.includes('5g') && !p.connectivity.includes('5G')) return false;
      if (state.features.includes('wireless') && !p.wirelessCharge) return false;
      if (state.features.includes('waterproof') && !/IP68|IP69/i.test(p.waterResistance)) return false;
      if (state.features.includes('foldable') && !p.foldable) return false;
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === 'battery') return b.battery - a.battery;
      if (state.sort === 'camera') return b.scores.camera - a.scores.camera;
      if (state.sort === 'performance') return b.scores.performance - a.scores.performance;
      if (state.sort === 'az') return a.name.localeCompare(b.name);
      return b.year - a.year || b.scores.performance - a.scores.performance;
    });

    document.getElementById('catalogCountLabel').textContent = `${list.length} máy`;
    const grid = document.getElementById('catalogGrid');
    if (list.length === 0) {
      grid.innerHTML = `
        <div class="spec-card" style="grid-column:1/-1;text-align:center;padding:40px">
          <h3>Không có máy nào khớp bộ lọc</h3>
          <p style="color:var(--text-muted)">Thử nới lỏng tiêu chí pin, kích thước màn hình hoặc đặt lại bộ lọc.</p>
          <button type="button" id="emptyResetBtn" class="btn btn-primary btn-sm">Đặt lại tất cả bộ lọc</button>
        </div>
      `;
      document.getElementById('emptyResetBtn').addEventListener('click', () => document.getElementById('resetFiltersBtn').click());
    } else {
      grid.innerHTML = list.map((p) => renderPhoneCard(p)).join('');
    }
  };

  // Bind filter inputs
  document.getElementById('catalogSearchInput').addEventListener('input', (e) => {
    state.q = e.target.value;
    applyAndRender();
  });
  document.getElementById('catalogSortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    applyAndRender();
  });
  document.getElementById('filterBrands').addEventListener('change', () => {
    state.brands = [...document.querySelectorAll('#filterBrands input:checked')].map((el) => el.value);
    applyAndRender();
  });
  document.getElementById('filterFeatures').addEventListener('change', () => {
    state.features = [...document.querySelectorAll('#filterFeatures input:checked')].map((el) => el.value);
    applyAndRender();
  });
  document.getElementById('filterOs').addEventListener('change', (e) => { state.os = e.target.value; applyAndRender(); });
  document.getElementById('filterScreen').addEventListener('change', (e) => { state.screen = e.target.value; applyAndRender(); });
  document.getElementById('filterRam').addEventListener('change', (e) => { state.ramMin = Number(e.target.value); applyAndRender(); });
  document.getElementById('filterStorage').addEventListener('change', (e) => { state.storageMin = Number(e.target.value); applyAndRender(); });
  document.getElementById('filterBattery').addEventListener('change', (e) => { state.battery = e.target.value; applyAndRender(); });
  document.getElementById('filterCamera').addEventListener('change', (e) => { state.cameraMin = Number(e.target.value); applyAndRender(); });
  document.getElementById('filterYear').addEventListener('change', (e) => { state.year = e.target.value; applyAndRender(); });

  document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    state.q = '';
    state.brands = [];
    state.os = 'all';
    state.screen = 'all';
    state.ramMin = 0;
    state.storageMin = 0;
    state.battery = 'all';
    state.cameraMin = 0;
    state.year = 'all';
    state.features = [];
    document.getElementById('catalogSearchInput').value = '';
    document.querySelectorAll('#catalogFilterPanel input[type="checkbox"]').forEach((c) => { c.checked = false; });
    ['filterOs', 'filterScreen', 'filterBattery', 'filterYear'].forEach((id) => { document.getElementById(id).value = 'all'; });
    ['filterRam', 'filterStorage', 'filterCamera'].forEach((id) => { document.getElementById(id).value = '0'; });
    applyAndRender();
  });

  applyAndRender();
}
