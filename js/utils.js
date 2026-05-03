// ─── UTILS ────────────────────────────────────────────────────
const money    = n => `PKR ${Number(n||0).toLocaleString()}`;
const pad      = n => String(n).padStart(2,'0');
const qs       = s => document.querySelector(s);
const qsa      = s => document.querySelectorAll(s);
const initials = name => { const p=(name||'').trim().split(' '); return (p[0][0]||'')+(p[1]?p[1][0]:''); };

// ─── THEME ────────────────────────────────────────────────────
function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch(e) {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
  try { localStorage.setItem(THEME_KEY, theme); } catch(e) {}
  qsa('[data-theme-btn]').forEach(b => b.classList.toggle('active', b.dataset.themeBtn === theme));
}
function bindThemeToggle() {
  qsa('[data-theme-btn]').forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.themeBtn)));
}

// ─── TOAST ────────────────────────────────────────────────────
function toast(msg, type = '') {
  const el = qs('#toast');
  el.textContent = msg;
  el.className = type ? `show ${type}` : 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => el.className = '', 2800);
}

// ─── MODAL ────────────────────────────────────────────────────
function showModal(html) {
  const root = qs('#modal-root');
  root.innerHTML = `<div class="modal-overlay">${html}</div>`;
  root.querySelector('.modal-overlay').addEventListener('click', e => {
    if (e.target.classList.contains('modal-overlay')) closeModal();
  });
  // trap scroll
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  qs('#modal-root').innerHTML = '';
  document.body.style.overflow = '';
}

// ─── RECEIPT MODAL ────────────────────────────────────────────
function showReceipt(p, t) {
  showModal(`<div class="modal" style="max-width:420px">
    <div class="modal-header">
      <span class="modal-title">Rent Receipt</span>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn btn-ghost btn-sm no-print" onclick="window.print()">${icons.print} Print</button>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
    </div>
    <div style="text-align:center;padding:10px 0 14px;border-bottom:1px solid var(--border);margin-bottom:14px">
      <div style="font-size:20px;font-weight:700;color:var(--accent)">RentFlow</div>
      <div style="font-size:11px;color:var(--text2)">Official Rent Receipt</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:0">
      ${[['Receipt #','REC-'+p.id],['Tenant',t.name],['Tenant ID',t.id],['Property',t.property],['Unit',t.unit],['Month',p.month],['Amount',money(p.amount)],['Date',p.date||CURRENT_DATE],['Collected By',p.collectedBy],['Status',p.status]].map(([k,v])=>`
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span style="color:var(--text2)">${k}</span><span style="font-weight:500">${v}</span>
      </div>`).join('')}
    </div>
    <div style="margin-top:14px;text-align:center;font-size:11px;color:var(--text3)">RentFlow v${APP_VERSION}</div>
  </div>`);
}

// ─── MOBILE CHECK ─────────────────────────────────────────────
function isMobile() { return window.innerWidth <= 768; }

// ─── COLLECTOR NAMES LIST ─────────────────────────────────────
function collectorNames(data) {
  return (data.collectors || []).map(c => c.name || c);
}

// ─── COLLECTOR SELECT OPTIONS ─────────────────────────────────
function collectorOptions(data, selectedName) {
  return collectorNames(data).map(n => `<option ${n === selectedName ? 'selected' : ''}>${n}</option>`).join('');
}

// ─── MONTH SELECT OPTIONS ─────────────────────────────────────
function monthOptions(data, selectedM) {
  return monthList(data).map(m => `<option ${m === selectedM ? 'selected' : ''}>${m}</option>`).join('');
}
