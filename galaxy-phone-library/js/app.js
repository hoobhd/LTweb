// Main SPA router & shell bindings for GalaxyDex
import { store, showToast } from './store.js';
import { bindCardActions, syncGlobalUI } from './components.js';
import { renderHome, renderCatalog } from './views/home-catalog.js';
import { renderDetail, renderCompare, renderBrands, renderNeeds, renderQuiz, renderAbout } from './views/detail-compare-more.js';

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const query = new URLSearchParams(queryPart || '');
  return { path, query };
}

function renderCurrentRoute() {
  const appRoot = document.getElementById('app');
  if (!appRoot || !store.data) return;

  const { path, query } = parseRoute();

  if (path === '/' || path === '') {
    renderHome(appRoot);
  } else if (path === '/danh-sach') {
    renderCatalog(appRoot, query);
  } else if (path.startsWith('/dien-thoai/')) {
    const id = decodeURIComponent(path.replace('/dien-thoai/', ''));
    renderDetail(appRoot, id);
  } else if (path === '/so-sanh') {
    renderCompare(appRoot);
  } else if (path === '/hang' || path.startsWith('/hang/')) {
    const brandId = path.startsWith('/hang/') ? decodeURIComponent(path.replace('/hang/', '')) : '';
    renderBrands(appRoot, brandId);
  } else if (path === '/nhu-cau') {
    renderNeeds(appRoot, query);
  } else if (path === '/trac-nghiem') {
    renderQuiz(appRoot);
  } else if (path === '/gioi-thieu') {
    renderAbout(appRoot);
  } else {
    renderHome(appRoot);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  syncGlobalUI(path);
}

async function bootstrap() {
  const appRoot = document.getElementById('app');
  try {
    await store.init();
  } catch (err) {
    appRoot.innerHTML = `
      <section class="section container" style="text-align:center;padding:60px 16px">
        <h1>Không thể tải dữ liệu thư viện</h1>
        <p style="color:var(--text-muted)">Vui lòng mở trang qua máy chủ cục bộ HTTP (ví dụ <code>start-server.ps1</code>) thay vì mở trực tiếp tệp <code>file://</code>.</p>
      </section>
    `;
    return;
  }

  bindCardActions(document.body);
  store.subscribe(() => syncGlobalUI(parseRoute().path));

  // Header & Drawer interactions
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    store.toggleTheme();
    if (parseRoute().path.startsWith('/dien-thoai/')) {
      renderCurrentRoute();
    }
    showToast(store.theme === 'dark' ? 'Đã bật Chế độ Tối Galaxy' : 'Đã bật Chế độ Sáng tối giản');
  });

  const mobileNav = document.getElementById('mobileNav');
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    mobileNav.classList.toggle('open');
  });
  mobileNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) mobileNav.classList.remove('open');
  });

  const drawer = document.getElementById('savedDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const setDrawer = (open) => {
    drawer.classList.toggle('open', open);
    drawerBackdrop.classList.toggle('open', open);
  };
  document.getElementById('openSavedDrawerBtn').addEventListener('click', () => setDrawer(true));
  document.getElementById('closeSavedDrawerBtn').addEventListener('click', () => setDrawer(false));
  drawerBackdrop.addEventListener('click', () => setDrawer(false));
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-drawer]')) setDrawer(false);
  });

  // Floating Compare Dock actions
  document.getElementById('floatingCompareDock').addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove-dock]');
    if (rm) {
      store.toggleCompare(rm.dataset.removeDock);
    }
  });
  document.getElementById('compareDockClearBtn').addEventListener('click', () => {
    store.clearCompare();
    showToast('Đã xóa danh sách so sánh');
  });

  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

bootstrap();
