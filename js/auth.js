// ─── AUTH ─────────────────────────────────────────────────────
// Section keys — used only in Settings, not signup
const OPTIONAL_SECTIONS = [
  { key:'expenses',   label:'Expense Tracker',      desc:'Track repairs, utilities, maintenance costs' },
  { key:'complaints', label:'Maintenance Requests',  desc:'Tenant complaints & maintenance management' },
  { key:'reports',    label:'Reports & Analytics',   desc:'Charts, trends, monthly breakdowns' },
];

// ── AUTH ENTRY POINT ──
function renderAuth(view) {
  // view = 'landing' | 'login-landlord' | 'login-tenant' | 'signup'
  const v = view || 'landing';
  qs('#app').innerHTML = `<div id="auth-root"></div>`;
  if      (v === 'landing')         _authLanding();
  else if (v === 'login-landlord')  _authLoginLandlord();
  else if (v === 'login-tenant')    _authLoginTenant();
  else if (v === 'signup')          _authSignup();
}

// ── SHARED HEADER ──
function _authHeader(backView) {
  return `
  <div class="ath-topbar">
    ${backView ? `<button class="ath-back" onclick="renderAuth('${backView}')">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M13 4l-6 6 6 6"/>
      </svg>
    </button>` : `<div style="width:36px"></div>`}
    <div class="ath-logo">
      <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
        <rect width="28" height="28" rx="8" fill="#6c7fff" fill-opacity=".18"/>
        <path d="M14 4l10 8v12H4V12z" stroke="#6c7fff" stroke-width="2" stroke-linejoin="round"/>
        <path d="M11 24v-6h6v6" stroke="#6c7fff" stroke-width="2"/>
      </svg>
      <span>RentFlow</span>
    </div>
    <div class="theme-toggle" style="gap:2px;padding:2px">
      <button type="button" data-theme-btn="dark" style="width:24px;height:24px;font-size:12px">${icons.moon}</button>
      <button type="button" data-theme-btn="light" style="width:24px;height:24px;font-size:12px">${icons.sun}</button>
    </div>
  </div>`;
}

// ─────────────────────────────────────────────────────────────
// 1. LANDING  — choose role
// ─────────────────────────────────────────────────────────────
function _authLanding() {
  qs('#auth-root').innerHTML = `
  <div class="ath-page" id="ath-landing">
    ${_authHeader(null)}

    <div class="ath-hero">
      <div class="ath-hero-icon">
        <svg width="52" height="52" viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="9" fill="#6c7fff" fill-opacity=".15"/>
          <path d="M14 3l11 8.5V26H3V11.5z" stroke="#6c7fff" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M10 26v-7h8v7" stroke="#6c7fff" stroke-width="1.8"/>
        </svg>
      </div>
      <h1 class="ath-hero-title">Welcome to<br><span>RentFlow</span></h1>
      <p class="ath-hero-sub">Professional property management<br>for landlords and tenants</p>
    </div>

    <div class="ath-body">
      <p class="ath-choose-label">Continue as</p>

      <button class="ath-role-card" id="btn-landlord" onclick="renderAuth('login-landlord')">
        <div class="ath-role-icon ath-role-icon--blue">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="3" y="10" width="18" height="11" rx="2"/>
            <path d="M12 3L2 10h20z"/>
            <rect x="9" y="16" width="6" height="5"/>
          </svg>
        </div>
        <div class="ath-role-text">
          <div class="ath-role-name">Landlord / Admin</div>
          <div class="ath-role-desc">Manage properties, tenants & rent</div>
        </div>
        <svg class="ath-chevron" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 5l5 5-5 5"/></svg>
      </button>

      <button class="ath-role-card" id="btn-tenant" onclick="renderAuth('login-tenant')">
        <div class="ath-role-icon ath-role-icon--green">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <circle cx="12" cy="7" r="4"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
        </div>
        <div class="ath-role-text">
          <div class="ath-role-name">Tenant</div>
          <div class="ath-role-desc">View rent, notices & complaints</div>
        </div>
        <svg class="ath-chevron" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 5l5 5-5 5"/></svg>
      </button>

      <div class="ath-divider"><span>New landlord?</span></div>
      <button class="ath-outline-btn" onclick="renderAuth('signup')">Create Account</button>
    </div>

    <div class="ath-footer">RentFlow v${APP_VERSION}</div>
  </div>`;

  bindThemeToggle();
}

// ─────────────────────────────────────────────────────────────
// 2. LANDLORD LOGIN
// ─────────────────────────────────────────────────────────────
function _authLoginLandlord() {
  qs('#auth-root').innerHTML = `
  <div class="ath-page" id="ath-login">
    ${_authHeader('landing')}

    <div class="ath-login-hero">
      <div class="ath-login-role-badge ath-login-role-badge--blue">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect x="3" y="10" width="18" height="11" rx="2"/>
          <path d="M12 3L2 10h20z"/>
          <rect x="9" y="16" width="6" height="5"/>
        </svg>
      </div>
      <h2 class="ath-login-title">Landlord Login</h2>
      <p class="ath-login-sub">Sign in to your admin dashboard</p>
    </div>

    <div class="ath-body">
      <div class="ath-demo-pill">
        <span class="ath-demo-dot"></span>
        <span><b>Demo:</b> admin@rentflow.com &nbsp;/&nbsp; 123456</span>
      </div>

      <div class="ath-field">
        <label>Email Address</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 5 7-5"/></svg>
          <input id="ll-email" type="email" placeholder="admin@rentflow.com" autocomplete="email"/>
        </div>
      </div>
      <div class="ath-field">
        <label>Password</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="12" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>
          <input id="ll-pass" type="password" placeholder="••••••••" autocomplete="current-password"/>
          <button class="ath-eye" onclick="_toggleEye('ll-pass',this)">${icons.eye}</button>
        </div>
      </div>

      <button class="ath-primary-btn" id="ll-submit">Sign In as Landlord</button>
      <p class="ath-switch-link">New here? <span onclick="renderAuth('signup')">Create account</span></p>
    </div>
    <div class="ath-footer">RentFlow v${APP_VERSION}</div>
  </div>`;

  const submit = () => {
    const u = qs('#ll-email').value.trim();
    const p = qs('#ll-pass').value.trim();
    if (!u||!p) { toast('Enter email and password','error'); return; }
    const d = loadData();
    if (u.toLowerCase()===d.landlord.email.toLowerCase() && p===d.landlord.password) {
      setSession({ role:'landlord', name:d.landlord.name, isMain:true, sections:d.landlord.sections||[] });
      currentView='payments'; renderApp(); return;
    }
    const acc = (d.landlordAccounts||[]).find(a=>a.email.toLowerCase()===u.toLowerCase()&&a.password===p);
    if (acc) {
      setSession({ role:'landlord', name:acc.name, accountId:acc.id, sections:acc.sections||[] });
      currentView='payments'; renderApp(); return;
    }
    toast('Invalid credentials','error');
    qs('#ll-submit').classList.add('ath-shake');
    setTimeout(()=>qs('#ll-submit')?.classList.remove('ath-shake'),500);
  };
  qs('#ll-submit').onclick = submit;
  qs('#ll-pass').addEventListener('keydown', e=>{ if(e.key==='Enter') submit(); });
  bindThemeToggle();
}

// ─────────────────────────────────────────────────────────────
// 3. TENANT LOGIN
// ─────────────────────────────────────────────────────────────
function _authLoginTenant() {
  qs('#auth-root').innerHTML = `
  <div class="ath-page" id="ath-login">
    ${_authHeader('landing')}

    <div class="ath-login-hero">
      <div class="ath-login-role-badge ath-login-role-badge--green">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="7" r="4"/>
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
        </svg>
      </div>
      <h2 class="ath-login-title">Tenant Login</h2>
      <p class="ath-login-sub">Enter your ID and password</p>
    </div>

    <div class="ath-body">
      <div class="ath-demo-pill">
        <span class="ath-demo-dot" style="background:var(--green)"></span>
        <span><b>Demo:</b> TEN-001 &nbsp;/&nbsp; 123456</span>
      </div>

      <div class="ath-field">
        <label>Mobile / User ID / Email</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="5" r="3"/><path d="M2 14c0-3 2.7-5 6-5s6 2 6 5"/></svg>
          <input id="tt-id" type="text" placeholder="0300xxxxxxx  or  TEN-001" autocomplete="username"/>
        </div>
      </div>
      <div class="ath-field">
        <label>Password</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="12" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>
          <input id="tt-pass" type="password" placeholder="••••••••" autocomplete="current-password"/>
          <button class="ath-eye" onclick="_toggleEye('tt-pass',this)">${icons.eye}</button>
        </div>
      </div>

      <button class="ath-primary-btn ath-primary-btn--green" id="tt-submit">Sign In as Tenant</button>
      <p class="ath-switch-link">Contact your landlord if you forgot credentials</p>
    </div>
    <div class="ath-footer">RentFlow v${APP_VERSION}</div>
  </div>`;

  const submit = () => {
    const u = qs('#tt-id').value.trim();
    const p = qs('#tt-pass').value.trim();
    if (!u||!p) { toast('Enter ID and password','error'); return; }
    const uLow = u.toLowerCase();
    const d    = loadData();
    const ten  = d.tenants.find(x=>{
      const mId  = (x.id||'').toLowerCase()===uLow;
      const mMob = (x.mobile||'')===u;
      const mEm  = (x.email||'').toLowerCase()===uLow;
      const mPw  = (x.password||'123456')===p;
      return (mId||mMob||mEm) && mPw;
    });
    if (ten) {
      setSession({ role:'tenant', name:ten.name, tenantId:ten.id });
      currentView='dashboard'; renderApp();
    } else {
      toast('Invalid credentials','error');
      qs('#tt-submit').classList.add('ath-shake');
      setTimeout(()=>qs('#tt-submit')?.classList.remove('ath-shake'),500);
    }
  };
  qs('#tt-submit').onclick = submit;
  qs('#tt-pass').addEventListener('keydown', e=>{ if(e.key==='Enter') submit(); });
  bindThemeToggle();
}

// ─────────────────────────────────────────────────────────────
// 4. SIGNUP (landlord)
// ─────────────────────────────────────────────────────────────
function _authSignup() {
  qs('#auth-root').innerHTML = `
  <div class="ath-page ath-page--scroll" id="ath-signup">
    ${_authHeader('landing')}

    <div class="ath-login-hero">
      <div class="ath-login-role-badge ath-login-role-badge--amber">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="8" r="4"/><path d="M6 20v-1a6 6 0 0112 0v1"/>
          <path d="M19 3v4M21 5h-4"/>
        </svg>
      </div>
      <h2 class="ath-login-title">Create Account</h2>
      <p class="ath-login-sub">Set up your landlord dashboard</p>
    </div>

    <div class="ath-body">
      <div class="ath-field">
        <label>Full Name *</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="5" r="3"/><path d="M2 14c0-3 2.7-5 6-5s6 2 6 5"/></svg>
          <input id="sg-name" type="text" placeholder="Your full name"/>
        </div>
      </div>
      <div class="ath-field">
        <label>Email Address *</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 5 7-5"/></svg>
          <input id="sg-email" type="email" placeholder="your@email.com"/>
        </div>
      </div>
      <div class="ath-field">
        <label>Password *</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="12" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>
          <input id="sg-pass" type="password" placeholder="Min 6 characters"/>
          <button class="ath-eye" onclick="_toggleEye('sg-pass',this)">${icons.eye}</button>
        </div>
      </div>
      <div class="ath-field">
        <label>Confirm Password *</label>
        <div class="ath-input-wrap">
          <svg class="ath-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="12" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>
          <input id="sg-pass2" type="password" placeholder="Repeat password"/>
        </div>
      </div>

      <div class="ath-demo-pill" style="margin-top:4px">
        <span class="ath-demo-dot" style="background:var(--accent)"></span>
        <div>
          <div style="font-weight:500;color:var(--text);margin-bottom:2px">Default sections included:</div>
          <div>Properties · Tenants · Payments · Sub-Landlords · Notices</div>
          <div style="margin-top:3px;color:var(--accent)">Add more (Reports, Expenses etc.) from <strong>Settings ⚙️</strong> after login</div>
        </div>
      </div>

      <button class="ath-primary-btn" id="sg-submit" style="margin-top:14px">Create Account</button>
      <p class="ath-switch-link">Already have an account? <span onclick="renderAuth('landing')">Sign In</span></p>
    </div>
    <div class="ath-footer">RentFlow v${APP_VERSION}</div>
  </div>`;

  qs('#sg-submit').onclick = () => {
    const name  = qs('#sg-name').value.trim();
    const email = qs('#sg-email').value.trim().toLowerCase();
    const pass  = qs('#sg-pass').value.trim();
    const pass2 = qs('#sg-pass2').value.trim();
    if (!name||!email||!pass)  { toast('All fields required','error'); return; }
    if (pass !== pass2)         { toast('Passwords do not match','error'); return; }
    if (pass.length < 6)        { toast('Password min 6 characters','error'); return; }
    const d = loadData();
    if ((d.landlordAccounts||[]).find(a=>a.email===email)||d.landlord.email===email) { toast('Email already registered','error'); return; }
    const sections = []; // new account: no optional sections — landlord adds from Settings ⚙️
    const newAcc   = { id:'LA-'+Date.now(), name, email, password:pass, sections, createdAt:CURRENT_DATE };
    if (!d.landlordAccounts) d.landlordAccounts=[];
    d.landlordAccounts.push(newAcc); saveData(d);
    setSession({ role:'landlord', name, accountId:newAcc.id, sections });
    currentView='payments'; renderApp();
    toast(`Welcome, ${name}!`,'success');
  };
  bindThemeToggle();
}

// ── helper ──
function _toggleEye(inputId, btn) {
  const i = document.getElementById(inputId);
  if (i) i.type = i.type==='password'?'text':'password';
}
