/* ─── CityConnect Hub — Shared JS ───────────────────────── */

const API_BASE = 'https://cityconnect-mlfl.onrender.com/api';

// ─── API CLIENT ───────────────────────────────────────────
const api = {
  getToken: () => localStorage.getItem('cc_token'),
  getUser: () => JSON.parse(localStorage.getItem('cc_user') || 'null'),

  headers(isFormData = false) {
    const h = {};
    if (!isFormData) h['Content-Type'] = 'application/json';
    const token = this.getToken();
    if (token) h['Authorization'] = `Bearer ${token}`;
    return h;
  },

  async request(method, path, body = null, isFormData = false) {
    const opts = { method, headers: this.headers(isFormData) };
    if (body) opts.body = isFormData ? body : JSON.stringify(body);
    try {
      const res = await fetch(`${API_BASE}${path}`, opts);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
      return data;
    } catch (err) {
      throw err;
    }
  },

  get:    (path)        => api.request('GET', path),
  post:   (path, body)  => api.request('POST', path, body),
  put:    (path, body)  => api.request('PUT', path, body),
  delete: (path)        => api.request('DELETE', path),
  upload: (path, form)  => api.request('POST', path, form, true),
};

// ─── AUTH UTILS ───────────────────────────────────────────
const auth = {
  isLoggedIn:  () => !!api.getToken(),
  getUser:     () => api.getUser(),
  login(token, user) { localStorage.setItem('cc_token', token); localStorage.setItem('cc_user', JSON.stringify(user)); },
  logout() { localStorage.removeItem('cc_token'); localStorage.removeItem('cc_user'); window.location.href = '../index.html'; },
  requireAuth() { if (!this.isLoggedIn()) { toast.error('Please login to continue'); setTimeout(() => window.location.href = 'login.html', 1200); return false; } return true; },
};

// ─── TOAST ────────────────────────────────────────────────
const toast = {
  container: null,
  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(message, type = '', duration = 3500) {
    this.init();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', warning: '⚠' };
    el.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    this.container.appendChild(el);
    setTimeout(() => { el.style.animation = 'slideIn 0.3s reverse'; setTimeout(() => el.remove(), 280); }, duration);
  },
  success: (msg) => toast.show(msg, 'success'),
  error:   (msg) => toast.show(msg, 'error'),
  warning: (msg) => toast.show(msg, 'warning'),
  info:    (msg) => toast.show(msg),
};

// ─── MODAL UTILS ──────────────────────────────────────────
const modal = {
  open(id)  { document.getElementById(id)?.classList.add('open'); },
  close(id) { document.getElementById(id)?.classList.remove('open'); },
  closeAll() { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); },
};
document.addEventListener('click', e => { if (e.target.classList.contains('modal-overlay')) modal.closeAll(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.closeAll(); });

// ─── TABS ─────────────────────────────────────────────────
function initTabs(containerId) {
  const container = document.getElementById(containerId) || document;
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      container.querySelector(`#${target}`)?.classList.add('active');
    });
  });
}

// ─── STAR RATING ──────────────────────────────────────────
function initStarRating(containerId, onRate) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let current = 0;
  container.querySelectorAll('.star').forEach((star, i) => {
    star.addEventListener('mouseover', () => {
      container.querySelectorAll('.star').forEach((s, j) => s.classList.toggle('hover', j <= i));
    });
    star.addEventListener('mouseout', () => {
      container.querySelectorAll('.star').forEach((s, j) => s.classList.toggle('active', j < current));
      container.querySelectorAll('.star').forEach(s => s.classList.remove('hover'));
    });
    star.addEventListener('click', () => {
      current = i + 1;
      container.querySelectorAll('.star').forEach((s, j) => s.classList.toggle('active', j < current));
      if (onRate) onRate(current);
    });
  });
}

// ─── DRAG-AND-DROP UPLOAD ─────────────────────────────────
function initDropZone(zoneId, inputId, previewId) {
  const zone  = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!zone || !input) return;

  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('drag-over');
    input.files = e.dataTransfer.files;
    showPreview(e.dataTransfer.files);
  });
  input.addEventListener('change', () => showPreview(input.files));

  function showPreview(files) {
    if (!preview) return;
    preview.innerHTML = '';
    Array.from(files).forEach(file => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;display:inline-block;margin:4px';
      if (file.type.startsWith('image')) {
        const img = document.createElement('img');
        img.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--border)';
        img.src = URL.createObjectURL(file);
        wrap.appendChild(img);
      } else {
        wrap.innerHTML = `<div style="width:80px;height:80px;background:var(--surface);border-radius:8px;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted);text-align:center;padding:4px">${file.name}</div>`;
      }
      preview.appendChild(wrap);
    });
  }
}

// ─── NAVBAR SETUP ─────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('elevated', window.scrollY > 10);
  });

  // Auth state in nav
  const user = auth.getUser();
  const loginBtn = document.getElementById('navLoginBtn');
  const userMenu = document.getElementById('navUserMenu');
  const userName  = document.getElementById('navUserName');

  if (user && auth.isLoggedIn()) {
    if (loginBtn)  loginBtn.style.display = 'none';
    if (userMenu)  userMenu.style.display = 'flex';
    if (userName)  userName.textContent = user.name.split(' ')[0];
  } else {
    if (loginBtn)  loginBtn.style.display = '';
    if (userMenu)  userMenu.style.display = 'none';
  }
}

// ─── FORMAT UTILS ─────────────────────────────────────────
const fmt = {
  date:  (d) => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
  time:  (d) => new Date(d).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }),
  relativeTime(d) {
    const diff = (Date.now() - new Date(d)) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff/86400)}d ago`;
    return this.date(d);
  },
  currency: (n) => `₹${Number(n).toLocaleString('en-IN')}`,
  capitalize: (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g,' '),
};

// ─── CATEGORY ICONS ───────────────────────────────────────
const categoryIcons = {
  pothole:'🕳️', streetlight:'💡', garbage:'🗑️', water:'🚰', sewage:'🔧',
  tree:'🌳', encroachment:'🚧', noise:'🔊', electricity:'⚡', road:'🛣️',
  footpath:'🚶', park:'🌿', building:'🏗️', other:'📋'
};

// ─── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTabs();
});



