// Detail, Compare, Brands + Timelines, Needs + Quiz, and About/Contact views
import { store, updatePageMeta, showToast } from '../store.js';
import { renderPhoneCard, renderRadarChart, escapeHtml } from '../components.js';
import { renderPhoneIllustration, renderCameraSampleSvg } from '../phone-art.js';
import { cleanupHomeTimers } from './home-catalog.js';

function getContrastSafeAccent(hex, theme) {
  const clean = (hex || '#2563eb').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

  if (theme === 'dark') {
    // Lift overly dark accents so they stay crisp on #0f172a
    if (lum < 0.28) {
      const nr = Math.min(255, Math.round(r + (255 - r) * 0.45));
      const ng = Math.min(255, Math.round(g + (255 - g) * 0.45));
      const nb = Math.min(255, Math.round(b + (255 - b) * 0.52));
      return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
    }
    return `#${full}`;
  }

  // Darken overly pale/silver/white accents in light mode so text & radar stay high-contrast
  if (lum > 0.48) {
    const nr = Math.round(r * 0.42);
    const ng = Math.round(g * 0.46);
    const nb = Math.round(b * 0.56);
    return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
  }
  return `#${full}`;
}

export function renderDetail(root, phoneId) {
  cleanupHomeTimers();
  const phone = store.getPhone(phoneId);
  if (!phone) {
    root.innerHTML = `
      <section class="section container" style="text-align:center;padding:60px 16px">
        <h1>Không tìm thấy mẫu điện thoại này</h1>
        <p style="color:var(--text-muted)">Có thể đường dẫn chưa đúng hoặc máy chưa có trong thư viện.</p>
        <a href="#/danh-sach" class="btn btn-primary">Quay lại thư viện</a>
      </section>
    `;
    return;
  }

  store.addRecent(phone.id);
  updatePageMeta(`${phone.name} — Thông số & Đánh giá`, `${phone.tagline} Màn hình ${phone.display.sizeText}, chip ${phone.chip}, pin ${phone.battery}mAh.`);

  let colorIdx = 0;
  let viewMode = 'dual';
  let activeTab = 'overview';

  const getAccent = () => getContrastSafeAccent(phone.colors[colorIdx]?.hex || '#2563eb', store.theme);

  const similarPhones = store.data.phones
    .filter((p) => p.id !== phone.id)
    .sort((a, b) => {
      const scoreDiffA = Math.abs(a.scores.camera - phone.scores.camera) + Math.abs(a.display.size - phone.display.size) * 15;
      const scoreDiffB = Math.abs(b.scores.camera - phone.scores.camera) + Math.abs(b.display.size - phone.display.size) * 15;
      return scoreDiffA - scoreDiffB;
    })
    .slice(0, 3);

  const renderTabContent = () => {
    const accent = getAccent();
    if (activeTab === 'specs') {
      return `
        <div class="spec-group-grid">
          <div class="spec-card">
            <h3>📱 Màn hình</h3>
            <div class="spec-row"><span class="spec-key">Kích thước</span><span class="spec-val">${escapeHtml(phone.display.sizeText)}</span></div>
            <div class="spec-row"><span class="spec-key">Tấm nền</span><span class="spec-val">${escapeHtml(phone.display.type)}</span></div>
            <div class="spec-row"><span class="spec-key">Độ phân giải</span><span class="spec-val">${escapeHtml(phone.display.resolution)}</span></div>
            <div class="spec-row"><span class="spec-key">Tần số quét</span><span class="spec-val">${phone.display.refreshRate} Hz</span></div>
            <div class="spec-row"><span class="spec-key">Độ sáng tối đa</span><span class="spec-val">${escapeHtml(phone.display.brightness)}</span></div>
          </div>
          <div class="spec-card">
            <h3>⚡ Hiệu năng & Bộ nhớ</h3>
            <div class="spec-row"><span class="spec-key">Vi xử lý</span><span class="spec-val">${escapeHtml(phone.chip)}</span></div>
            <div class="spec-row"><span class="spec-key">RAM</span><span class="spec-val">${phone.ram.map((r) => r + 'GB').join(' / ')}</span></div>
            <div class="spec-row"><span class="spec-key">Bộ nhớ trong</span><span class="spec-val">${phone.storage.map((s) => s >= 1024 ? '1TB' : s + 'GB').join(' / ')}</span></div>
            <div class="spec-row"><span class="spec-key">Hệ điều hành</span><span class="spec-val">${escapeHtml(phone.osDetail)}</span></div>
          </div>
          <div class="spec-card">
            <h3>📷 Camera</h3>
            <div class="spec-row"><span class="spec-key">Camera chính</span><span class="spec-val">${escapeHtml(phone.camera.main)}</span></div>
            <div class="spec-row"><span class="spec-key">Góc siêu rộng</span><span class="spec-val">${escapeHtml(phone.camera.ultrawide)}</span></div>
            <div class="spec-row"><span class="spec-key">Tele / Zoom</span><span class="spec-val">${escapeHtml(phone.camera.tele)}</span></div>
            <div class="spec-row"><span class="spec-key">Selfie</span><span class="spec-val">${escapeHtml(phone.camera.selfie)}</span></div>
          </div>
          <div class="spec-card">
            <h3>🔋 Pin & Sạc</h3>
            <div class="spec-row"><span class="spec-key">Dung lượng pin</span><span class="spec-val">${phone.battery} mAh</span></div>
            <div class="spec-row"><span class="spec-key">Sạc nhanh có dây</span><span class="spec-val">${phone.fastCharge} W</span></div>
            <div class="spec-row"><span class="spec-key">Sạc không dây</span><span class="spec-val">${phone.wirelessCharge ? `Có (${phone.wirelessChargeW}W)` : 'Không'}</span></div>
          </div>
          <div class="spec-card">
            <h3>📡 Kết nối</h3>
            <div class="spec-row"><span class="spec-key">Chuẩn kết nối</span><span class="spec-val">${phone.connectivity.map(escapeHtml).join(', ')}</span></div>
          </div>
          <div class="spec-card">
            <h3>📐 Thiết kế & Độ bền</h3>
            <div class="spec-row"><span class="spec-key">Kích thước</span><span class="spec-val">${escapeHtml(phone.dimensions)}</span></div>
            <div class="spec-row"><span class="spec-key">Trọng lượng</span><span class="spec-val">${phone.weight} g</span></div>
            <div class="spec-row"><span class="spec-key">Kháng nước / bụi</span><span class="spec-val">${escapeHtml(phone.waterResistance)}</span></div>
          </div>
        </div>
      `;
    }

    if (activeTab === 'camera') {
      return `
        <div class="spec-card">
          <h3>Phân tích hệ thống ống kính</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:12px">
            ${phone.cameraNotes.map((n) => `
              <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
                <strong style="color:var(--device-accent)">${escapeHtml(n.lens)}</strong>
                <p style="margin:6px 0 0;font-size:0.88rem;color:var(--text-muted)">${escapeHtml(n.detail)}</p>
              </div>
            `).join('')}
          </div>
          <h3 style="margin-top:22px">Mô phỏng đặc tính ảnh chụp</h3>
          <div class="cam-samples-grid">
            <div class="cam-sample-card">
              ${renderCameraSampleSvg('landscape', accent)}
              <div style="padding:10px 12px;font-size:0.82rem"><strong>Ban ngày / Phong cảnh</strong><div style="color:var(--text-muted)">${escapeHtml(phone.camera.main)}</div></div>
            </div>
            <div class="cam-sample-card">
              ${renderCameraSampleSvg('portrait', accent)}
              <div style="padding:10px 12px;font-size:0.82rem"><strong>Chân dung & Tele</strong><div style="color:var(--text-muted)">${escapeHtml(phone.camera.tele)}</div></div>
            </div>
            <div class="cam-sample-card">
              ${renderCameraSampleSvg('night', accent)}
              <div style="padding:10px 12px;font-size:0.82rem"><strong>Thiếu sáng / Đêm</strong><div style="color:var(--text-muted)">Chống rung OIS + xử lý đa khung hình</div></div>
            </div>
          </div>
        </div>
      `;
    }

    if (activeTab === 'performance') {
      const b = phone.benchmarks;
      const bars = [
        { label: 'AnTuTu Benchmark v10', val: b.antutu.toLocaleString('vi-VN'), pct: Math.min(100, Math.round((b.antutu / 2700000) * 100)) },
        { label: 'Geekbench 6 (Đơn nhân)', val: `${b.geekbenchSingle} điểm`, pct: Math.min(100, Math.round((b.geekbenchSingle / 3600) * 100)) },
        { label: 'Geekbench 6 (Đa nhân)', val: `${b.geekbenchMulti} điểm`, pct: Math.min(100, Math.round((b.geekbenchMulti / 10500) * 100)) },
        { label: '3DMark Wild Life Extreme (Đồ họa)', val: `${b.gpu3dmark} điểm`, pct: Math.min(100, Math.round((b.gpu3dmark / 6800) * 100)) }
      ];
      return `
        <div class="spec-card">
          <h3>Hiệu năng & Điểm Benchmark tham khảo (${escapeHtml(phone.chip)})</h3>
          <p style="color:var(--text-muted);font-size:0.88rem;margin-top:0">Điểm số giúp hình dung sức mạnh tương đối; độ mượt thực tế còn phụ thuộc vào tối ưu hệ điều hành (${escapeHtml(phone.osDetail)}).</p>
          <div class="bench-list">
            ${bars.map((item) => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.9rem;font-weight:600">
                  <span>${item.label}</span>
                  <span style="color:var(--device-accent)">${item.val}</span>
                </div>
                <div class="bench-bar-track">
                  <div class="bench-bar-fill" style="width:${item.pct}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Overview Tab
    return `
      <div class="spec-card">
        <h3>Hiểu nhanh về ${escapeHtml(phone.name)}</h3>
        <p style="font-size:0.98rem;line-height:1.7">${escapeHtml(phone.overview)}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:18px">
          <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
            <div style="font-size:0.8rem;color:var(--text-muted)">Phiên bản bộ nhớ</div>
            <div style="font-weight:700;margin-top:4px">RAM ${phone.ram.map((r) => r + 'GB').join(' / ')} • ROM ${phone.storage.map((s) => s >= 1024 ? '1TB' : s + 'GB').join(' / ')}</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
            <div style="font-size:0.8rem;color:var(--text-muted)">Màu sắc ra mắt</div>
            <div style="font-weight:700;margin-top:4px">${phone.colors.map((c) => escapeHtml(c.name)).join(', ')}</div>
          </div>
          <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
            <div style="font-size:0.8rem;color:var(--text-muted)">Giá tham khảo khi ra mắt</div>
            <div style="font-weight:700;margin-top:4px">${escapeHtml(phone.referencePrice)}</div>
          </div>
        </div>
      </div>
    `;
  };

  const renderPage = () => {
    const accent = getAccent();
    const isCompared = store.compareIds.includes(phone.id);
    const isFav = store.isFavorite(phone.id);

    root.innerHTML = `
      <div class="container section" style="--device-accent:${escapeHtml(accent)}">
        <div style="margin-bottom:14px;display:flex;align-items:center;gap:8px;font-size:0.86rem;color:var(--text-muted)">
          <a href="#/">Trang chủ</a> <span>/</span>
          <a href="#/danh-sach?brand=${escapeHtml(phone.brandId)}">${escapeHtml(phone.brand)}</a> <span>/</span>
          <strong style="color:var(--text)">${escapeHtml(phone.name)}</strong>
        </div>

        <section class="detail-hero">
          <div class="gallery-stage">
            <div class="gallery-canvas" id="detailGalleryCanvas">
              ${renderPhoneIllustration(phone, { colorIndex: colorIdx, view: viewMode })}
            </div>
            <div class="gallery-views">
              ${phone.images.map((img) => `
                <button type="button" class="view-tab-btn ${viewMode === img.view ? 'active' : ''}" data-view-mode="${img.view}">${escapeHtml(img.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="detail-meta">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <span class="pill pill-accent">${escapeHtml(phone.brand)}</span>
              <span class="pill">Ra mắt ${escapeHtml(phone.releaseDate)}</span>
              <span class="pill">${escapeHtml(phone.os)}</span>
            </div>
            <h1 style="font-family:var(--font-display);font-size:clamp(1.6rem,3.2vw,2.35rem);margin:12px 0 8px;line-height:1.15">${escapeHtml(phone.name)}</h1>
            <p style="font-size:1.02rem;color:var(--text-muted);margin:0 0 8px">${escapeHtml(phone.tagline)}</p>
            <div style="font-size:0.84rem;color:var(--text-subtle)">Tham khảo khi ra mắt: ${escapeHtml(phone.referencePrice)}</div>

            <div style="margin-top:14px">
              <div style="font-size:0.82rem;font-weight:700;color:var(--text-muted)">Chọn màu thân máy (ảnh & tông trang đổi theo):</div>
              <div class="swatch-row">
                ${phone.colors.map((c, idx) => `
                  <button type="button" class="swatch-btn ${idx === colorIdx ? 'active' : ''}" data-color-idx="${idx}">
                    <span class="swatch-dot" style="background:${escapeHtml(c.hex)}"></span>
                    <span>${escapeHtml(c.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">
              <button type="button" id="detailCompareBtn" class="btn btn-primary">
                ${isCompared ? '✓ Đang trong so sánh' : '+ So sánh với máy khác'}
              </button>
              <button type="button" id="detailFavBtn" class="btn btn-secondary">
                ${isFav ? '♥ Đã lưu xem sau' : '♡ Lưu xem sau'}
              </button>
              <button type="button" id="detailShareBtn" class="btn btn-secondary">🔗 Chia sẻ</button>
            </div>
          </div>
        </section>

        <section class="highlights-grid">
          <div class="highlight-box"><div class="highlight-val">${escapeHtml(phone.display.sizeText)}</div><div class="highlight-lbl">${phone.display.refreshRate}Hz AMOLED</div></div>
          <div class="highlight-box"><div class="highlight-val">${phone.battery} mAh</div><div class="highlight-lbl">Sạc ${phone.fastCharge}W</div></div>
          <div class="highlight-box"><div class="highlight-val">${phone.camera.mainMP} MP</div><div class="highlight-lbl">Camera chính</div></div>
          <div class="highlight-box"><div class="highlight-val">${Math.max(...phone.ram)} GB</div><div class="highlight-lbl">RAM tối đa</div></div>
          <div class="highlight-box"><div class="highlight-val">${phone.weight} g</div><div class="highlight-lbl">Trọng lượng</div></div>
          <div class="highlight-box"><div class="highlight-val">${escapeHtml(phone.waterResistance.split(' ')[0])}</div><div class="highlight-lbl">Kháng nước bụi</div></div>
        </section>

        <section style="margin-top:26px">
          <div class="tabs-bar" id="detailTabsBar">
            <button type="button" class="tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-detail-tab="overview">Tổng quan</button>
            <button type="button" class="tab-btn ${activeTab === 'specs' ? 'active' : ''}" data-detail-tab="specs">Thông số kỹ thuật</button>
            <button type="button" class="tab-btn ${activeTab === 'camera' ? 'active' : ''}" data-detail-tab="camera">Camera</button>
            <button type="button" class="tab-btn ${activeTab === 'performance' ? 'active' : ''}" data-detail-tab="performance">Hiệu năng</button>
          </div>
          <div id="detailTabHost">${renderTabContent()}</div>
        </section>

        <section class="detail-insights-grid">
          <div style="display:flex;flex-direction:column;gap:18px">
            <div class="pros-cons-grid">
              <div class="pros-box">
                <strong style="color:var(--win-text)">✓ Điểm mạnh nổi bật</strong>
                <ul class="clean-list">
                  ${phone.pros.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}
                </ul>
              </div>
              <div class="cons-box">
                <strong style="color:#dc2626">! Điểm cần cân nhắc</strong>
                <ul class="clean-list">
                  ${phone.cons.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div class="spec-card">
              <h3>🎯 Chiếc máy này phù hợp với ai?</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:12px">
                ${phone.suitableFor.map((s) => `
                  <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
                    <strong>${escapeHtml(s.group)}</strong>
                    <p style="margin:6px 0 0;font-size:0.86rem;color:var(--text-muted)">${escapeHtml(s.reason)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="radar-card">
            <h3 style="margin:0 0 8px;font-family:var(--font-display)">Biểu đồ đánh giá tổng thể</h3>
            <p style="margin:0 0 12px;font-size:0.84rem;color:var(--text-muted);text-align:center">Cân bằng 5 khía cạnh trải nghiệm thực tế</p>
            ${renderRadarChart(phone.scores, accent)}
          </div>
        </section>

        <section class="section" style="padding-bottom:10px">
          <div class="section-header">
            <div>
              <h2 class="section-title">Máy tương tự & Đối thủ cùng phân khúc</h2>
              <p class="section-subtitle">Bấm xem chi tiết hoặc thêm nhanh vào bảng so sánh</p>
            </div>
          </div>
          <div class="phones-grid">
            ${similarPhones.map((p) => renderPhoneCard(p)).join('')}
          </div>
        </section>
      </div>
    `;

    // Bind interactive controls
    root.querySelectorAll('[data-color-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        colorIdx = Number(btn.dataset.colorIdx);
        renderPage();
      });
    });

    root.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.viewMode;
        document.getElementById('detailGalleryCanvas').innerHTML = renderPhoneIllustration(phone, { colorIndex: colorIdx, view: viewMode });
        root.querySelectorAll('[data-view-mode]').forEach((b) => b.classList.toggle('active', b.dataset.viewMode === viewMode));
      });
    });

    root.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.detailTab;
        document.getElementById('detailTabHost').innerHTML = renderTabContent();
        root.querySelectorAll('[data-detail-tab]').forEach((b) => b.classList.toggle('active', b.dataset.detailTab === activeTab));
      });
    });

    document.getElementById('detailCompareBtn').addEventListener('click', () => {
      if (!store.compareIds.includes(phone.id)) {
        const res = store.toggleCompare(phone.id);
        if (res.limitReached) {
          showToast('Đã đủ 3 máy trong danh sách so sánh — mở trang so sánh để thay thế.');
        } else {
          showToast(`Đã thêm ${phone.name} vào so sánh`);
        }
      }
      window.location.hash = '#/so-sanh';
    });

    document.getElementById('detailFavBtn').addEventListener('click', () => {
      const added = store.toggleFavorite(phone.id);
      showToast(added ? `Đã lưu ${phone.name}` : `Đã bỏ lưu ${phone.name}`);
      renderPage();
    });

    document.getElementById('detailShareBtn').addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Đã sao chép liên kết của máy!');
      } catch {
        showToast(`Liên kết: ${url}`);
      }
    });
  };

  renderPage();
}

export function renderCompare(root) {
  cleanupHomeTimers();
  const { phones } = store.data;
  updatePageMeta('So sánh điện thoại cạnh nhau', 'So sánh 2–3 chiếc điện thoại với điểm thắng nổi bật, lọc điểm khác biệt và tóm tắt tự động.');

  let onlyDiff = false;

  const draw = () => {
    const selected = store.compareIds.map((id) => store.getPhone(id)).filter(Boolean);

    const rows = [
      { label: 'Hãng & Năm ra mắt', get: (p) => `${p.brand} (${p.year})`, num: (p) => p.year, higherWins: true },
      { label: 'Hệ điều hành', get: (p) => p.osDetail },
      { label: 'Kích thước màn hình', get: (p) => `${p.display.sizeText} • ${p.display.refreshRate}Hz`, num: (p) => p.display.size, higherWins: true },
      { label: 'Công nghệ màn hình', get: (p) => p.display.type },
      { label: 'Điểm Màn hình', get: (p) => `${p.scores.display}/100`, num: (p) => p.scores.display, higherWins: true },
      { label: 'Vi xử lý (Chip)', get: (p) => p.chip },
      { label: 'RAM tối đa', get: (p) => `${Math.max(...p.ram)} GB`, num: (p) => Math.max(...p.ram), higherWins: true },
      { label: 'Điểm AnTuTu (tham khảo)', get: (p) => p.benchmarks.antutu.toLocaleString('vi-VN'), num: (p) => p.benchmarks.antutu, higherWins: true },
      { label: 'Camera chính', get: (p) => p.camera.main, num: (p) => p.camera.mainMP, higherWins: true },
      { label: 'Camera Tele / Zoom', get: (p) => p.camera.tele },
      { label: 'Điểm Camera tổng thể', get: (p) => `${p.scores.camera}/100`, num: (p) => p.scores.camera, higherWins: true },
      { label: 'Dung lượng pin', get: (p) => `${p.battery} mAh`, num: (p) => p.battery, higherWins: true },
      { label: 'Sạc nhanh có dây', get: (p) => `${p.fastCharge} W`, num: (p) => p.fastCharge, higherWins: true },
      { label: 'Sạc không dây', get: (p) => p.wirelessCharge ? `Có (${p.wirelessChargeW}W)` : 'Không', num: (p) => p.wirelessChargeW || 0, higherWins: true },
      { label: 'Trọng lượng (nhẹ hơn)', get: (p) => `${p.weight} g`, num: (p) => p.weight, higherWins: false },
      { label: 'Kháng nước / bụi', get: (p) => p.waterResistance }
    ];

    const visibleRows = onlyDiff && selected.length >= 2
      ? rows.filter((r) => new Set(selected.map((p) => r.get(p))).size > 1)
      : rows;

    // Auto Summary Calculation
    let summaryHtml = '';
    if (selected.length >= 2) {
      const categories = [
        { key: 'camera', label: 'Camera' },
        { key: 'battery', label: 'Pin' },
        { key: 'performance', label: 'Hiệu năng' },
        { key: 'display', label: 'Màn hình' },
        { key: 'design', label: 'Thiết kế' }
      ];
      const winsByPhone = {};
      selected.forEach((p) => { winsByPhone[p.id] = []; });

      categories.forEach((cat) => {
        const bestVal = Math.max(...selected.map((p) => p.scores[cat.key]));
        const winners = selected.filter((p) => p.scores[cat.key] === bestVal);
        if (winners.length < selected.length) {
          winners.forEach((w) => winsByPhone[w.id].push(cat.label));
        }
      });

      const sentences = selected.map((p) => {
        const w = winsByPhone[p.id];
        return w.length > 0
          ? `<strong>${escapeHtml(p.name)}</strong> nhỉnh hơn về <strong>${w.join(', ')}</strong>.`
          : `<strong>${escapeHtml(p.name)}</strong> giữ sự cân bằng đồng đều (${p.weight}g).`;
      });

      summaryHtml = `
        <div class="compare-summary-box">
          <h3 style="margin:0 0 8px;font-family:var(--font-display)">💡 Tóm tắt tự động</h3>
          <p style="margin:0;line-height:1.7">${sentences.join(' ')}</p>
        </div>
      `;
    }

    root.innerHTML = `
      <section class="section container">
        <div class="section-header">
          <div>
            <h1 class="section-title">So sánh điện thoại</h1>
            <p class="section-subtitle">Đặt 2–3 máy cạnh nhau, tự động tô xanh bên vượt trội ở từng tiêu chí</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
            <label class="compare-check ${onlyDiff ? 'checked' : ''}" style="cursor:pointer;padding:7px 14px">
              <input type="checkbox" id="onlyDiffToggle" ${onlyDiff ? 'checked' : ''} style="accent-color:var(--accent)" />
              <span>Chỉ hiện điểm khác biệt</span>
            </label>
            ${selected.length > 0 ? `<button type="button" id="clearComparePageBtn" class="btn btn-ghost btn-sm">Xóa hết</button>` : ''}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:20px">
          ${[0, 1, 2].map((slotIdx) => {
            const p = selected[slotIdx];
            return `
              <div class="spec-card" style="display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center">
                <select class="select-field" data-slot-select="${slotIdx}" aria-label="Chọn máy cột ${slotIdx + 1}">
                  <option value="">— ${slotIdx < 2 ? 'Chọn máy so sánh' : 'Thêm máy thứ 3 (tùy chọn)'} —</option>
                  ${phones.map((item) => `<option value="${escapeHtml(item.id)}" ${p?.id === item.id ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}
                </select>
                ${p ? `
                  <a href="#/dien-thoai/${escapeHtml(p.id)}" class="compare-preview-art">
                    ${renderPhoneIllustration(p, { colorIndex: 0, view: 'dual' })}
                  </a>
                  <a href="#/dien-thoai/${escapeHtml(p.id)}" style="font-weight:700">${escapeHtml(p.name)}</a>
                ` : `<div style="height:140px;display:grid;place-items:center;color:var(--text-subtle);font-size:0.86rem">Chưa chọn máy</div>`}
              </div>
            `;
          }).join('')}
        </div>

        ${selected.length < 2 ? `
          <div class="spec-card" style="text-align:center;padding:32px">
            <p style="margin:0;color:var(--text-muted)">Hãy chọn ít nhất 2 chiếc máy ở phía trên để bắt đầu bảng so sánh chi tiết.</p>
          </div>
        ` : `
          <div class="compare-table-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th>Tiêu chí</th>
                  ${selected.map((p) => `<th style="color:var(--text);font-family:var(--font-display)">${escapeHtml(p.name)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${visibleRows.map((r) => {
                  let bestIdxSet = new Set();
                  if (r.num) {
                    const vals = selected.map((p) => r.num(p));
                    const target = r.higherWins ? Math.max(...vals) : Math.min(...vals);
                    const allEqual = vals.every((v) => v === target);
                    if (!allEqual) {
                      vals.forEach((v, idx) => { if (v === target) bestIdxSet.add(idx); });
                    }
                  }
                  return `
                    <tr>
                      <th>${escapeHtml(r.label)}</th>
                      ${selected.map((p, idx) => {
                        const win = bestIdxSet.has(idx);
                        return `<td class="${win ? 'win-cell' : ''}">${escapeHtml(r.get(p))}${win ? '<span class="win-tag">Hơn</span>' : ''}</td>`;
                      }).join('')}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${summaryHtml}
        `}
      </section>
    `;

    root.querySelectorAll('[data-slot-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        store.setCompareSlot(Number(sel.dataset.slotSelect), sel.value);
        draw();
      });
    });

    const diffCheck = document.getElementById('onlyDiffToggle');
    if (diffCheck) {
      diffCheck.addEventListener('change', (e) => {
        onlyDiff = e.target.checked;
        draw();
      });
    }

    const clearBtn = document.getElementById('clearComparePageBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        store.clearCompare();
        draw();
      });
    }
  };

  draw();
}

export function renderBrands(root, brandSlug) {
  cleanupHomeTimers();
  const { brands, phones } = store.data;
  let activeBrandId = brands.some((b) => b.id === brandSlug) ? brandSlug : brands[0].id;
  updatePageMeta('Hãng điện thoại & Dòng thời gian phát triển', 'Khám phá triết lý từng hãng và dòng thời gian tiến hóa qua các thế hệ máy.');

  const draw = () => {
    const brand = store.getBrand(activeBrandId);
    const brandPhones = phones.filter((p) => p.brandId === brand.id);

    root.innerHTML = `
      <section class="section container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Các hãng & Dòng thời gian</h1>
            <p class="section-subtitle">Xem hành trình tiến hóa sản phẩm và toàn bộ máy của từng thương hiệu</p>
          </div>
        </div>

        <div class="tabs-bar">
          ${brands.map((b) => `
            <button type="button" class="tab-btn ${b.id === brand.id ? 'active' : ''}" data-brand-tab="${escapeHtml(b.id)}">${escapeHtml(b.name)}</button>
          `).join('')}
        </div>

        <div class="spec-card" style="margin-bottom:24px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center">
            <div>
              <span class="pill pill-accent">${escapeHtml(brand.country)}</span>
              <h2 style="font-family:var(--font-display);margin:8px 0 4px">${escapeHtml(brand.name)}</h2>
              <p style="margin:0;color:var(--text-muted)">${escapeHtml(brand.slogan)}</p>
            </div>
            <a href="#/danh-sach?brand=${escapeHtml(brand.id)}" class="btn btn-secondary btn-sm">Lọc ${brandPhones.length} máy trong thư viện →</a>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr;gap:28px">
          <div>
            <h3 style="font-family:var(--font-display);margin:0 0 16px">🕰️ Dòng thời gian các đời máy tiêu biểu</h3>
            <div class="timeline-list">
              ${brand.timeline.map((item) => `
                <div class="timeline-item">
                  <span class="pill pill-accent">${item.year}</span>
                  <strong style="display:block;margin:6px 0 4px;font-size:1.02rem">${escapeHtml(item.model)}</strong>
                  <p style="margin:0;font-size:0.88rem;color:var(--text-muted)">${escapeHtml(item.note)}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <h3 style="font-family:var(--font-display);margin:0 0 16px">📱 Các mẫu ${escapeHtml(brand.name)} trong thư viện</h3>
            <div class="phones-grid">
              ${brandPhones.map((p) => renderPhoneCard(p)).join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-brand-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBrandId = btn.dataset.brandTab;
        draw();
      });
    });
  };

  draw();
}

export function renderNeeds(root, queryParams) {
  cleanupHomeTimers();
  const { phones } = store.data;
  let focus = queryParams.get('focus') || 'camera';
  updatePageMeta('Gợi ý điện thoại theo nhu cầu', 'Chọn máy phù hợp cho chụp ảnh, chơi game, pin bền, màn hình đẹp hoặc nhỏ gọn.');

  const categories = {
    camera: {
      title: 'Chụp ảnh & quay video đẹp',
      desc: 'Cảm biến lớn, ống kính tele quang học sắc nét và thuật toán xử lý màu ổn định.',
      list: [...phones].sort((a, b) => b.scores.camera - a.scores.camera).slice(0, 6)
    },
    gaming: {
      title: 'Chơi game & hiệu năng cao',
      desc: 'Vi xử lý 3nm đầu bảng, GPU mạnh và tần số quét 120Hz ổn định.',
      list: [...phones].sort((a, b) => b.scores.performance - a.scores.performance).slice(0, 6)
    },
    battery: {
      title: 'Pin trâu & dùng bền nhiều năm',
      desc: 'Dung lượng pin lớn 5000–6000mAh, kháng nước tốt và hỗ trợ cập nhật dài hạn.',
      list: [...phones].sort((a, b) => b.battery - a.battery).slice(0, 6)
    },
    display: {
      title: 'Màn hình đẹp & giải trí',
      desc: 'Độ sáng cao, chống chói xuất sắc hoặc màn hình gập 7.6 inch rộng rãi.',
      list: [...phones].sort((a, b) => b.scores.display - a.scores.display).slice(0, 6)
    },
    compact: {
      title: 'Gọn nhẹ vừa lòng bàn tay',
      desc: 'Dưới 6.4 inch hoặc trọng lượng nhẹ dễ thao tác một tay suốt ngày.',
      list: phones.filter((p) => p.compact || p.weight <= 193).sort((a, b) => a.weight - b.weight)
    }
  };

  const draw = () => {
    const active = categories[focus] || categories.camera;
    root.innerHTML = `
      <section class="section container">
        <div class="section-header">
          <div>
            <h1 class="section-title">Gợi ý theo nhu cầu thực tế</h1>
            <p class="section-subtitle">Không chạy theo thông số thừa — chọn nhóm đúng với cách bạn dùng máy mỗi ngày</p>
          </div>
          <a href="#/trac-nghiem" class="btn btn-primary btn-sm">✨ Làm bài trắc nghiệm 5 câu</a>
        </div>

        <div class="tabs-bar">
          <button type="button" class="tab-btn ${focus === 'camera' ? 'active' : ''}" data-need-tab="camera">📷 Chụp ảnh đẹp</button>
          <button type="button" class="tab-btn ${focus === 'gaming' ? 'active' : ''}" data-need-tab="gaming">🎮 Chơi game</button>
          <button type="button" class="tab-btn ${focus === 'battery' ? 'active' : ''}" data-need-tab="battery">🔋 Pin trâu & bền</button>
          <button type="button" class="tab-btn ${focus === 'display' ? 'active' : ''}" data-need-tab="display">✨ Màn hình đẹp</button>
          <button type="button" class="tab-btn ${focus === 'compact' ? 'active' : ''}" data-need-tab="compact">🪶 Gọn nhẹ</button>
        </div>

        <div class="spec-card" style="margin-bottom:20px">
          <h2 style="margin:0 0 4px;font-family:var(--font-display)">${escapeHtml(active.title)}</h2>
          <p style="margin:0;color:var(--text-muted)">${escapeHtml(active.desc)}</p>
        </div>

        <div class="phones-grid">
          ${active.list.map((p) => renderPhoneCard(p)).join('')}
        </div>
      </section>
    `;

    root.querySelectorAll('[data-need-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        focus = btn.dataset.needTab;
        draw();
      });
    });
  };

  draw();
}

export function renderQuiz(root) {
  cleanupHomeTimers();
  const { quiz, phones } = store.data;
  updatePageMeta('Trắc nghiệm tìm điện thoại hợp bạn', 'Trả lời 5 câu hỏi ngắn để nhận 3 gợi ý điện thoại khớp nhất với thói quen của bạn.');

  let step = 0;
  const answers = {};

  const computeRecommendations = () => {
    const scored = phones.map((p) => {
      let score = 50;
      const a0 = answers.priority;
      if (a0?.weights) {
        Object.entries(a0.weights).forEach(([k, w]) => {
          if (k === 'compact') {
            score += (p.compact ? 24 : 0);
          } else {
            score += ((p.scores[k] || 75) - 70) * 0.7 * w;
          }
        });
      }
      const a1 = answers.size;
      if (a1?.pref === 'compact') score += p.compact ? 25 : -10;
      if (a1?.pref === 'large') score += p.display.size >= 6.5 ? 16 : -6;
      if (a1?.pref === 'foldable') score += p.foldable ? 40 : -15;

      const a2 = answers.os;
      if (a2?.os && a2.os !== 'any') {
        score += p.os === a2.os ? 25 : -40;
      }

      const a3 = answers.usage;
      if (a3?.segment === 'balanced') score += (p.scores.battery + p.scores.design) * 0.12;
      if (a3?.segment === 'pro') score += (p.scores.camera + p.scores.display) * 0.16;
      if (a3?.segment === 'power') score += (p.scores.performance + p.scores.battery) * 0.18;

      const a4 = answers.charging;
      if (a4?.fastChargeMin > 0) {
        score += p.fastCharge >= a4.fastChargeMin ? 18 : -8;
      }

      const matchPct = Math.max(64, Math.min(99, Math.round(score / 1.35)));
      return { phone: p, raw: score, matchPct };
    });

    return scored.sort((a, b) => b.raw - a.raw).slice(0, 3);
  };

  const draw = () => {
    if (step >= quiz.length) {
      const top3 = computeRecommendations();
      root.innerHTML = `
        <section class="section container">
          <div style="text-align:center;max-width:640px;margin:0 auto 28px">
            <span class="pill pill-accent">✨ Kết quả gợi ý dành cho bạn</span>
            <h1 class="section-title" style="margin-top:10px">Top 3 chiếc máy hợp với bạn nhất</h1>
            <p class="section-subtitle">Dựa trên ưu tiên về kích thước, hệ điều hành, hiệu năng và thói quen sạc của bạn.</p>
            <button type="button" id="retakeQuizBtn" class="btn btn-secondary btn-sm" style="margin-top:12px">↻ Làm lại trắc nghiệm</button>
          </div>
          <div class="phones-grid">
            ${top3.map((item, idx) => `
              <div>
                <div style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
                  <span class="pill pill-accent">Top ${idx + 1} • Phù hợp ${item.matchPct}%</span>
                </div>
                ${renderPhoneCard(item.phone)}
              </div>
            `).join('')}
          </div>
        </section>
      `;
      document.getElementById('retakeQuizBtn').addEventListener('click', () => {
        step = 0;
        Object.keys(answers).forEach((k) => delete answers[k]);
        draw();
      });
      return;
    }

    const q = quiz[step];
    root.innerHTML = `
      <section class="section container">
        <div class="quiz-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <span class="pill pill-accent">Câu hỏi ${step + 1} / ${quiz.length}</span>
            ${step > 0 ? `<button type="button" id="quizBackBtn" class="btn btn-ghost btn-sm">← Quay lại</button>` : ''}
          </div>
          <div class="bench-bar-track" style="margin-bottom:20px">
            <div class="bench-bar-fill" style="width:${Math.round(((step + 1) / quiz.length) * 100)}%"></div>
          </div>
          <h1 style="font-family:var(--font-display);font-size:1.35rem;margin:0 0 18px">${escapeHtml(q.question)}</h1>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${q.options.map((opt, idx) => `
              <button type="button" class="quiz-option" data-quiz-opt="${idx}">${escapeHtml(opt.label)}</button>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[q.id] = q.options[Number(btn.dataset.quizOpt)];
        step += 1;
        draw();
      });
    });

    const backBtn = document.getElementById('quizBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        step = Math.max(0, step - 1);
        draw();
      });
    }
  };

  draw();
}

export function renderAbout(root) {
  cleanupHomeTimers();
  updatePageMeta('Giới thiệu & Liên hệ', 'Triết lý thư viện điện thoại GalaxyDex — giúp bạn hiểu máy trước khi chọn.');

  root.innerHTML = `
    <section class="section container">
      <div style="max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:22px">
        <div class="spec-card" style="padding:28px">
          <span class="pill pill-accent">Triết lý GalaxyDex</span>
          <h1 style="font-family:var(--font-display);margin:10px 0 8px">Thư viện hiểu máy, không phải trang bán hàng</h1>
          <p style="color:var(--text-muted);line-height:1.7">
            Phần lớn trang web công nghệ chỉ đặt bảng thông số dày đặc cạnh nút "Mua ngay". GalaxyDex được xây dựng ngược lại:
            mọi mẫu điện thoại được trình bày với <strong>điểm mạnh/yếu thẳng thắn</strong>, <strong>nhóm người dùng phù hợp</strong>,
            biểu đồ radar 5 trục và công cụ so sánh trực quan để bạn tự tin chọn đúng chiếc máy phục vụ mình trong nhiều năm.
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:16px">
            <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
              <strong>Dữ liệu chuẩn hóa JSON</strong>
              <div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px">Toàn bộ cấu hình nằm gọn trong <code>data/phones.json</code>, dễ mở rộng lên Next.js/CMS.</div>
            </div>
            <div style="padding:14px;border-radius:12px;background:var(--bg-soft)">
              <strong>Lưu cục bộ không cần tài khoản</strong>
              <div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px">Danh sách yêu thích, so sánh và máy đã xem lưu ngay trên trình duyệt của bạn.</div>
            </div>
          </div>
        </div>

        <div class="spec-card" style="padding:28px">
          <h2 style="font-family:var(--font-display);margin:0 0 8px">Gửi góp ý hoặc đề xuất thêm máy</h2>
          <p style="color:var(--text-muted);margin:0 0 16px;font-size:0.9rem">Bạn muốn thư viện bổ sung mẫu điện thoại nào hoặc cập nhật thông tin? Hãy gửi tin nhắn cho chúng tôi.</p>
          <form id="contactForm" style="display:grid;gap:12px">
            <input type="text" required placeholder="Tên của bạn" class="select-field" />
            <input type="email" required placeholder="Email liên hệ" class="select-field" />
            <textarea rows="4" required placeholder="Mẫu máy muốn đề xuất hoặc góp ý..." class="select-field" style="resize:vertical"></textarea>
            <button type="submit" class="btn btn-primary" style="justify-self:start">Gửi góp ý</button>
          </form>
        </div>
      </div>
    </section>
  `;

  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    showToast('Cảm ơn bạn! Góp ý đã được ghi nhận.');
  });
}
