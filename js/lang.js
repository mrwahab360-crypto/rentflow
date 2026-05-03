// ══════════════════════════════════════════════════════════════
//  FONT SIZE + SETTINGS  —  lang.js  (English only)
// ══════════════════════════════════════════════════════════════

const FS_KEY  = 'rf_fs_v1';
let currentFs = 'md';

// ── SUGGESTIONS ──
const SUGGESTIONS = [
  'Lease expiry alerts — notify 30 & 7 days before contract ends',
  'Electricity & gas bill tracker per unit (meter reading + bill amount)',
  'Export monthly collection report as PDF (printable summary)',
  'Late fee auto-calculator — configurable per-day rate after due date',
  'Tenant document storage — CNIC scan & agreement photo upload',
  'Bulk Paid/Unpaid — mark entire property in one tap',
  'WhatsApp reminder button per tenant — one tap sends payment reminder',
  'Advance payment ledger — track advance used/remaining over time',
  'Vacancy tracker — mark units as available & track empty unit losses',
];

// ── FONT SIZE ──
const FS_SIZES = ['sm','md','lg','xl'];
function getFs()    { try { const s=localStorage.getItem(FS_KEY); if(FS_SIZES.includes(s)) return s; } catch(e){} return 'md'; }
function applyFs(s) {
  currentFs = FS_SIZES.includes(s) ? s : 'md';
  document.documentElement.setAttribute('data-fs', currentFs);
  try { localStorage.setItem(FS_KEY, currentFs); } catch(e){}
  qsa('[data-fs-btn]').forEach(b => b.classList.toggle('active', b.dataset.fsBtn === currentFs));
}

// ── SETTINGS DRAWER ──
function openSettings() {
  const drawer   = document.getElementById('rf-settings');
  const backdrop = document.getElementById('rf-backdrop');
  if (!drawer) return;
  const sl = document.getElementById('s-suggestions');
  if (sl) sl.innerHTML = SUGGESTIONS.map((s,i) => `
    <div class="sugg-item">
      <div class="sugg-num">${i+1}</div>
      <div style="color:var(--text2);line-height:1.5;font-size:12px">${s}</div>
    </div>`).join('');
  qsa('[data-fs-btn]').forEach(b => b.classList.toggle('active', b.dataset.fsBtn === currentFs));
  bindThemeToggle();
  drawer.classList.add('open');
  backdrop.classList.add('open');
}
function closeSettings() {
  const drawer   = document.getElementById('rf-settings');
  const backdrop = document.getElementById('rf-backdrop');
  if (drawer)   drawer.classList.remove('open');
  if (backdrop) backdrop.classList.remove('open');
}

// ── INIT ──
function initLangFs() { applyFs(getFs()); }
