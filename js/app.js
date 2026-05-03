// ─── STATE ────────────────────────────────────────────────────
let currentView   = 'payments';
let selectedMonth = CURRENT_MONTH;
let searchTerm    = '';

const GEAR_SVG = `<svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="2.5"/><path d="M8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2M3.4 3.4l.85.85M11.75 11.75l.85.85M3.4 12.6l.85-.85M11.75 4.25l.85-.85"/></svg>`;

// ─── APP SHELL ────────────────────────────────────────────────
function renderApp() {
  const session = getSession();
  if (!session) { renderAuth('landing'); return; }

  // Core sections always shown; optional sections based on landlord preference
  const coreSections = [
    { key:'properties',  label:'Properties',    icon:'building' },
    { key:'tenants',     label:'Tenants',        icon:'users'    },
    { key:'payments',    label:'Payments',       icon:'money'    },
    { key:'collectors',  label:'Sub-Landlords',  icon:'users'    },
    { key:'notices',     label:'Notices',        icon:'bell'     },
  ];
  const optionalSections = [
    { key:'reports',     label:'Reports',        icon:'chart'    },
    { key:'expenses',    label:'Expenses',       icon:'expense'  },
    { key:'complaints',  label:'Maintenance',    icon:'wrench'   },
  ];
  // session.sections = [] means no optional sections (new account)
  // session.sections = undefined means demo/main landlord — give all
  const enabledSections = (session.sections !== undefined) ? session.sections : ['expenses','complaints','reports'];
  const landlordNav = [
    ...coreSections,
    ...optionalSections.filter(s => enabledSections.includes(s.key)),
  ];
  const tenantNav = [
    { key:'dashboard',      label:'Dashboard',     icon:'home'    },
    { key:'rental-details', label:'My Rental',     icon:'receipt' },
    { key:'history',        label:'Payments',      icon:'money'   },
    { key:'complaints',     label:'Complaints',    icon:'wrench'  },
    { key:'notices',        label:'Notices',       icon:'bell'    },
  ];
  const nav      = session.role === 'landlord' ? landlordNav : tenantNav;
  const bnav4    = nav.slice(0, 4);
  const bnavMore = nav.slice(4);

  qs('#app').innerHTML = `
  <div class="app-shell">
    <div class="sidebar-overlay" id="s-overlay"></div>

    <!-- SIDEBAR -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <svg viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="7" fill="#6c7fff" fill-opacity=".15"/>
          <path d="M14 5l9 7v11H5V12z" stroke="#6c7fff" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M11 21v-5h6v5" stroke="#6c7fff" stroke-width="1.8"/>
        </svg>
        RentFlow
      </div>
      <div style="padding:10px 8px 0">
        <div class="nav-section">Menu</div>
        ${nav.map(item => `
          <div class="nav-item ${item.key===currentView?'active':''}" data-key="${item.key}">
            ${icons[item.icon]||icons.home}${item.label}
          </div>`).join('')}
      </div>
      <div class="sidebar-footer">
        <div class="user-info">
          <div class="avatar">${initials(session.name)}</div>
          <div>
            <div class="user-name">${session.name}</div>
            <div class="user-role">${session.role==='landlord'?'Landlord':'Tenant'}</div>
          </div>
        </div>
        <div class="nav-item" id="sidebar-settings-btn" style="margin-top:6px">${GEAR_SVG} Settings</div>
        <div class="nav-item" id="logout-btn" style="margin-top:2px">${icons.logout} Logout</div>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <div class="main-content">
      <header class="topbar">
        <button class="menu-btn" id="menu-btn">${icons.menu}</button>
        <div class="topbar-title">
          <h2 id="page-title">Dashboard</h2>
          <p id="page-sub"></p>
        </div>
        <div class="topbar-right no-print">
          <button class="gear-btn" id="topbar-gear-btn" title="Settings">${GEAR_SVG}</button>
          <div class="chip">${session.role==='landlord'?'Admin':'Tenant'}</div>
        </div>
      </header>
      <div class="page-content">
        <div id="view"></div>
        <div class="version-line no-print">RentFlow v${APP_VERSION}</div>
      </div>
    </div>

    <!-- BOTTOM NAV (mobile) -->
    <nav class="bottom-nav" id="bottom-nav">
      <div class="bnav-more-menu" id="bnav-more-menu">
        ${bnavMore.map(item=>`
          <button class="bnav-more-item ${item.key===currentView?'active':''}" data-key="${item.key}">
            ${icons[item.icon]||icons.home}<span>${item.label}</span>
          </button>`).join('')}
        <button class="bnav-more-item" id="bnav-settings-btn">${GEAR_SVG}<span>Settings</span></button>
        <button class="bnav-more-item" id="bnav-logout">${icons.logout}<span>Logout</span></button>
      </div>
      <div class="bottom-nav-inner">
        ${bnav4.map(item => {
          const isCenter = (session.role==='landlord' && item.key==='payments') ||
                           (session.role==='tenant'   && item.key==='dashboard');
          return `<button class="bnav-item ${isCenter?'center-btn':''} ${item.key===currentView?'active':''}" data-key="${item.key}">
            ${icons[item.icon]||icons.home}<span>${item.label}</span>
          </button>`;
        }).join('')}
        <button class="bnav-item" id="bnav-more-btn">${icons.more}<span>More</span></button>
      </div>
    </nav>
  </div>`;

  // sidebar toggle
  qs('#menu-btn').addEventListener('click', () => {
    qs('#sidebar').classList.toggle('open');
    qs('#s-overlay').classList.toggle('show');
  });
  qs('#s-overlay').addEventListener('click', closeSidebar);

  function closeSidebar() {
    qs('#sidebar').classList.remove('open');
    qs('#s-overlay').classList.remove('show');
  }

  // logout
  function doLogout() { clearSession(); selectedMonth = CURRENT_MONTH; renderAuth('landing'); }
  qs('#logout-btn').addEventListener('click', doLogout);
  const bnavLogout = qs('#bnav-logout');
  if (bnavLogout) bnavLogout.addEventListener('click', doLogout);

  // more menu
  const moreBtn  = qs('#bnav-more-btn');
  const moreMenu = qs('#bnav-more-menu');
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', e => { e.stopPropagation(); moreMenu.classList.toggle('open'); });
    document.addEventListener('click', e => {
      if (!moreMenu.contains(e.target) && e.target !== moreBtn)
        moreMenu.classList.remove('open');
    }, { capture: true });
  }

  // settings opener
  function openS() {
    closeSidebar();
    if (moreMenu) moreMenu.classList.remove('open');
    _fillSettings();
    openSettings();
  }
  qs('#topbar-gear-btn').addEventListener('click', openS);
  qs('#sidebar-settings-btn').addEventListener('click', openS);
  const bnavS = qs('#bnav-settings-btn');
  if (bnavS) bnavS.addEventListener('click', openS);

  // ── load view ──
  function loadView(key) {
    // landlord has no standalone "dashboard" — default to payments
    if (session.role === 'landlord' && key === 'dashboard') key = 'payments';
    currentView = key;

    qsa('.nav-item[data-key]').forEach(x    => x.classList.toggle('active', x.dataset.key===key));
    qsa('.bnav-item[data-key]').forEach(x   => x.classList.toggle('active', x.dataset.key===key));
    qsa('.bnav-more-item[data-key]').forEach(x => x.classList.toggle('active', x.dataset.key===key));
    closeSidebar();
    if (moreMenu) moreMenu.classList.remove('open');

    const data = loadData();
    const titles = {
      dashboard:'Dashboard', properties:'Properties', tenants:'Tenants',
      payments:'Payments', reports:'Reports & Analytics', expenses:'Expense Tracker',
      collectors:'Sub-Landlords',
      complaints: session.role==='landlord' ? 'Maintenance Requests' : 'My Complaints',
      notices:'Notices', 'rental-details':'My Rental Details', history:'Payment History',
    };
    qs('#page-title').textContent = titles[key] || key;
    qs('#page-sub').textContent   = '';

    if (session.role === 'landlord') {
      if      (key==='properties')  renderProperties(data);
      else if (key==='tenants')     renderTenants(data);
      else if (key==='payments')    renderPayments(data);
      else if (key==='reports')     renderReports(data);
      else if (key==='expenses')    renderExpenses(data);
      else if (key==='collectors')  renderCollectors(data);
      else if (key==='complaints')  renderComplaints(data, 'landlord');
      else if (key==='notices')     renderNotices(data, 'landlord');
      else                          renderPayments(data);
      // Settings: allow toggling sections from settings drawer
      
    } else {
      const ten = data.tenants.find(x => x.id === session.tenantId);
      if      (key==='dashboard')       renderTenantDashboard(data, ten);
      else if (key==='rental-details')  renderRentalDetails(ten);
      else if (key==='history')         renderTenantHistory(data, ten);
      else if (key==='complaints')      renderComplaints(data, 'tenant', ten);
      else if (key==='notices')         renderNotices(data, 'tenant');
    }
  }

  qsa('.nav-item[data-key]').forEach(i    => i.addEventListener('click', ()=>loadView(i.dataset.key)));
  qsa('.bnav-item[data-key]').forEach(i   => i.addEventListener('click', ()=>loadView(i.dataset.key)));
  qsa('.bnav-more-item[data-key]').forEach(i => i.addEventListener('click', ()=>loadView(i.dataset.key)));

  bindThemeToggle();
  loadView(currentView);
}

// ── fill settings drawer content ──
function _fillSettings() {
  qsa('[data-fs-btn]').forEach(b => b.classList.toggle('active', b.dataset.fsBtn === currentFs));
  bindThemeToggle();

  // Suggestions removed from settings panel

  // Section manager (only for landlord)
  const session = getSession();
  const secPanel = document.getElementById('s-sections');
  if (secPanel && session && session.role === 'landlord') {
    const OPTIONAL_KEYS = ['reports','expenses','complaints'];
    const OPTIONAL_META = {
      reports:    { label:'Reports & Analytics',   desc:'Charts, trends, monthly breakdowns',          icon:'📊' },
      expenses:   { label:'Expense Tracker',        desc:'Track repairs, utilities, maintenance costs', icon:'💸' },
      complaints: { label:'Maintenance Requests',   desc:'Tenant complaints & maintenance requests',    icon:'🔧' },
    };
    // undefined means demo/main (treat as all enabled)
    const enabled = (session.sections !== undefined) ? session.sections : OPTIONAL_KEYS;
    secPanel.innerHTML = `
      <div style="font-size:10px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px">Optional Dashboard Sections</div>
      <div style="font-size:11px;color:var(--text2);margin-bottom:10px">Select which sections appear in your sidebar</div>
      ${OPTIONAL_KEYS.map(k=>{
        const meta = OPTIONAL_META[k];
        const isOn = enabled.includes(k);
        return `<label style="display:flex;align-items:flex-start;gap:10px;padding:10px 0;cursor:pointer;border-bottom:1px solid var(--border)">
          <input type="checkbox" data-sec="${k}" ${isOn?'checked':''} style="accent-color:var(--accent2);width:16px;height:16px;flex-shrink:0;margin-top:2px"/>
          <div>
            <div style="font-size:13px;font-weight:500">${meta.icon} ${meta.label}</div>
            <div style="font-size:11px;color:var(--text2);margin-top:1px">${meta.desc}</div>
          </div>
        </label>`;
      }).join('')}
      <button class="btn btn-primary btn-sm" id="save-sections-btn" style="margin-top:12px;width:100%;padding:10px">Apply & Refresh</button>`;

    const saveBtn = document.getElementById('save-sections-btn');
    if (saveBtn) saveBtn.onclick = () => {
      const checked = [...secPanel.querySelectorAll('input[data-sec]:checked')].map(i=>i.dataset.sec);
      const d = loadData();
      // update in session
      const s = getSession();
      s.sections = checked;
      setSession(s);
      // update in data
      if (s.accountId) {
        const acc = (d.landlordAccounts||[]).find(a=>a.id===s.accountId);
        if (acc) acc.sections = checked;
      } else {
        d.landlord.sections = checked;
      }
      saveData(d);
      closeSettings();
      setTimeout(()=>renderApp(), 80);
      toast('Sections updated','success');
    };
  }
}

// ─── INIT ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  initLangFs();
  applyTheme(getPreferredTheme());
  getSession() ? renderApp() : renderAuth('landing');
});
