// ─── CONSTANTS ────────────────────────────────────────────────
const CURRENT_MONTH = 'Apr 2026';
const CURRENT_DATE  = '2026-04-20';
const APP_VERSION   = '4.0';
const STORE_KEY     = 'rentflow_v6';
const SESSION_KEY   = 'rentflow_session_v4';
const THEME_KEY     = 'rentflow_theme_v1';

// ─── SVG ICONS ────────────────────────────────────────────────
const icons = {
  home:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 7l6-5 6 5v7a1 1 0 01-1 1H3a1 1 0 01-1-1z"/><path d="M6 15v-6h4v6"/></svg>`,
  building: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="12" height="11" rx="1"/><path d="M6 3V2m4 1V2M2 8h12"/><path d="M5 11h1m4 0h1"/></svg>`,
  users:    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="5" r="2.5"/><path d="M1.5 13c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"/><circle cx="12" cy="5" r="2"/><path d="M14.5 13c0-2-1.5-3.5-3.5-3.5"/></svg>`,
  money:    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="4" width="14" height="9" rx="1.5"/><circle cx="8" cy="8.5" r="2"/><path d="M4 8.5h.01M12 8.5h.01"/></svg>`,
  chart:    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12l3-4 3 2 3-5 3 3"/><path d="M2 14h12"/></svg>`,
  bell:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2a4 4 0 014 4v4l1 2H3l1-2V6a4 4 0 014-4z"/><path d="M6.5 14a1.5 1.5 0 003 0"/></svg>`,
  wrench:   `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13.5 2.5a3 3 0 00-4 4L3 13a1 1 0 001.4 1.4l6.5-6.5a3 3 0 004-4z"/></svg>`,
  receipt:  `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 2h10a1 1 0 011 1v11l-2-1.5L10 14l-2-1.5L6 14l-2-1.5L2 14V3a1 1 0 011-1z"/><path d="M5 6h6M5 9h4"/></svg>`,
  logout:   `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 5l3 3-3 3M5 8h8"/></svg>`,
  plus:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3v10M3 8h10"/></svg>`,
  search:   `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.5"/><path d="M12 12l2 2"/></svg>`,
  edit:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 2l3 3-9 9H2v-3z"/></svg>`,
  trash:    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8l1-10"/></svg>`,
  print:    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="10" width="8" height="5" rx="1"/><path d="M4 10V5a1 1 0 011-1h6a1 1 0 011 1v5"/><path d="M4 12H2a1 1 0 01-1-1V8a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-1 1h-2"/><circle cx="12" cy="9" r=".5" fill="currentColor"/></svg>`,
  expense:  `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 3h12v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3z"/><path d="M2 6h12M6 9.5h4"/></svg>`,
  eye:      `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z"/><circle cx="8" cy="8" r="2"/></svg>`,
  lock:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="10" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>`,
  menu:     `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h14M3 10h14M3 14h14"/></svg>`,
  more:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="3" r="1"/><circle cx="8" cy="8" r="1"/><circle cx="8" cy="13" r="1"/></svg>`,
  sun:      `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.2 3.2l1.4 1.4M11.4 11.4l1.4 1.4M3.2 12.8l1.4-1.4M11.4 4.6l1.4-1.4"/></svg>`,
  moon:     `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 10a6 6 0 01-7-7 6 6 0 107 7z"/></svg>`,
};

// ─── SEED DATA ─────────────────────────────────────────────────
function buildSeed() {
  const pad = n => String(n).padStart(2, '0');
  const properties = [
    { id: 1, name: 'Shahazada Plaza', type: 'Plaza',  address: 'Main Market, Lahore', units: 42 },
    { id: 2, name: 'House 2',         type: 'House',  address: 'Model Town, Lahore',  units: 4  },
    { id: 3, name: 'House 3',         type: 'House',  address: 'Johar Town, Lahore',  units: 4  },
  ];

  // Sub-landlords (collectors) — now stored as objects with id
  const collectors = [
    { id: 'COL-01', name: 'Shair Zada',  mobile: '03001111111', role: 'collector' },
    { id: 'COL-02', name: 'Wahab Zada',  mobile: '03002222222', role: 'collector' },
    { id: 'COL-03', name: 'Shahab Zada', mobile: '03003333333', role: 'collector' },
  ];

  const shopNames  = ['Ali Raza','Bilal Ahmed','Hamza Khan','Usman Tariq','Saqib Mahmood','Danish Iqbal','Salman Javed','Awais Malik','Imran Qureshi','Farhan Ashraf','Adnan Saeed','Kamran Yousaf','Waqas Bashir','Muneeb Akhtar','Zeeshan Rauf','Noman Shah','Adeel Nawaz','Rizwan Raza','Tayyab Ali','Shahbaz Khan','Ahsan Jutt','Mudassar Rafiq','Haris Nadeem','Shahid Abbas'];
  const flatNames  = ['Sara Khan','Areeba Noor','Hina Batool','Maryam Aslam','Iqra Saleem','Rabia Javed','Kiran Fatima','Sana Tariq','Mahnoor Ali','Ayesha Khalid','Bushra Rauf','Eman Yasin','Anum Zahid','Laiba Noor','Maham Tariq','Sadia Asif','Komal Malik','Nida Rehman'];
  const h2Names    = ['Fahad Hassan','Naveed Khan','Asma Younas','Yasir Ahmed'];
  const h3Names    = ['Mariam Raza','Shahzaib Tariq','Urooj Fatima','Hassan Rauf'];

  const tenants = []; let c = 1;
  function mkTenant(name, fatherName, property, unit, rent, advance, type) {
    const id  = `TEN-${pad(c)}`;
    const mob = `0300${String(1000000 + c * 73).slice(-7)}`;
    tenants.push({
      id, password: '123456',
      mobile: mob,
      email:  `${name.toLowerCase().replace(/\s+/g,'.')}@example.com`,
      name, fatherName,
      cnic: `35202-${String(1000000+c*1357).slice(-7)}-${c%9+1}`,
      address: 'Lahore', property, unit, unitType: type,
      agreementDate: `2025-${pad((c%12)+1)}-${pad((c%27)+1)}`,
      advance, rent,
      electricMeter: `E-${1000+c}`, gasMeter: `G-${2000+c}`,
      active: true
    });
    c++;
  }

  shopNames.forEach((n,i)=>mkTenant(n,n.split(' ')[0]+' Senior','Shahazada Plaza',`Shop ${pad(i+1)}`,18000+(i%6)*1500,50000+(i%5)*10000,'Shop'));
  flatNames.forEach((n,i)=>mkTenant(n,n.split(' ')[0]+' Father','Shahazada Plaza',`Flat ${pad(i+1)}`,24000+(i%5)*2000,70000+(i%4)*10000,'Flat'));
  ['Ground Floor','First Floor','Second Floor','Third Floor'].forEach((u,i)=>mkTenant(h2Names[i],h2Names[i].split(' ')[0]+' Father','House 2',u,22000+i*1500,60000+i*5000,'Portion'));
  ['Ground Floor','First Floor','Second Floor','Third Floor'].forEach((u,i)=>mkTenant(h3Names[i],h3Names[i].split(' ')[0]+' Father','House 3',u,23000+i*1500,65000+i*5000,'Portion'));

  const payMonths = ['Jan 2026','Feb 2026','Mar 2026', CURRENT_MONTH];
  const payments = []; let pid = 1;
  tenants.forEach((t, i) => {
    payMonths.forEach((m, mi) => {
      const paid = mi < 3 ? (i % 6 !== 0 || mi === 0) : (i % 4 !== 0);
      payments.push({
        id: pid++, tenantId: t.id, month: m, amount: t.rent,
        date:        paid ? `2026-${pad(mi+1)}-${pad((i%12)+1)}` : '',
        status:      paid ? 'Paid' : 'Unpaid',
        collectedBy: paid ? collectors[i%3].name : '-'
      });
    });
  });

  const expenses = [
    { id:1, propertyName:'Shahazada Plaza', category:'Repair',   description:'Lift maintenance',      amount:15000, date:'2026-03-10' },
    { id:2, propertyName:'House 2',         category:'Utility',  description:'Water pump fix',         amount:8000,  date:'2026-03-15' },
    { id:3, propertyName:'Shahazada Plaza', category:'Cleaning', description:'Common area cleaning',   amount:5000,  date:'2026-04-01' },
    { id:4, propertyName:'House 3',         category:'Repair',   description:'Roof seepage repair',    amount:22000, date:'2026-04-05' },
  ];

  const complaints = [
    { id:1, tenantId:'TEN-001', tenantName:'Ali Raza',  unit:'Shop 01', property:'Shahazada Plaza', subject:'Electricity issue',  description:'Bijli ka masla hai — meter faulty lag raha hai',    date:'2026-04-10', status:'Pending'     },
    { id:2, tenantId:'TEN-025', tenantName:'Sara Khan', unit:'Flat 01', property:'Shahazada Plaza', subject:'Water leakage',      description:'Bathroom mein paani tapak raha hai',                 date:'2026-04-12', status:'In Progress' },
  ];

  const notices = [
    { id:1, text:'Rent 10 tareekh se pehle jama karein. Late fee applicable hogi.', date:'2026-04-01', priority:'high'   },
    { id:2, text:'Agar payment clear ho to admin se confirm karwa lein.',           date:'2026-04-05', priority:'normal' },
  ];

  return {
    landlord:   { email:'admin@rentflow.com', password:'123456', name:'Landlord Admin', sections:['expenses','complaints'] },
    collectors, properties, tenants, payments, expenses, complaints, notices
  };
}

// ─── STORAGE ───────────────────────────────────────────────────
function loadData() {
  try {
    const r = localStorage.getItem(STORE_KEY);
    if (r) {
      const d = JSON.parse(r);
      // ensure collectors are objects
      if (d.collectors && typeof d.collectors[0] === 'string') {
        d.collectors = d.collectors.map((n,i) => ({ id:`COL-0${i+1}`, name:n, mobile:'', role:'collector' }));
        saveData(d);
      }
      return d;
    }
  } catch(e) {}
  const d = buildSeed();
  localStorage.setItem(STORE_KEY, JSON.stringify(d));
  return d;
}
function saveData(d) { localStorage.setItem(STORE_KEY, JSON.stringify(d)); }

function getSession() {
  try { const r = localStorage.getItem(SESSION_KEY); return r ? JSON.parse(r) : null; }
  catch(e) { return null; }
}
function setSession(s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

// ─── PAYMENT HELPERS ──────────────────────────────────────────
function getPayment(data, tenantId, month) {
  return data.payments.find(p => p.tenantId === tenantId && p.month === month);
}
function ensurePayment(data, tenantId, month) {
  let p = getPayment(data, tenantId, month);
  if (!p) {
    const t = data.tenants.find(x => x.id === tenantId);
    if (!t) return null;
    p = { id: Date.now() + (Math.random()*100|0), tenantId, month, amount: t.rent, date:'', status:'Unpaid', collectedBy:'-' };
    data.payments.push(p);
  }
  return p;
}
function updatePayment(data, tenantId, status, collectedBy, month) {
  const p = ensurePayment(data, tenantId, month);
  const t = data.tenants.find(x => x.id === tenantId);
  if (!p || !t) return;
  p.amount      = t.rent;
  p.status      = status;
  p.collectedBy = status === 'Paid' ? collectedBy : '-';
  p.date        = status === 'Paid' ? CURRENT_DATE : '';
  saveData(data);
}

// ─── MONTH LIST ────────────────────────────────────────────────
function monthList(data) {
  const s = new Set([CURRENT_MONTH]);
  data.payments.forEach(p => s.add(p.month));
  const order = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return [...s].sort((a, b) => {
    const [am,ay] = a.split(' '); const [bm,by] = b.split(' ');
    return (Number(by)*12+order.indexOf(bm)) - (Number(ay)*12+order.indexOf(am));
  });
}

// ─── GENERATE UNIQUE TENANT ID ────────────────────────────────
function generateTenantId(data) {
  const nums = data.tenants.map(t => parseInt(t.id.replace('TEN-',''),10)).filter(n=>!isNaN(n));
  const max  = nums.length ? Math.max(...nums) : 0;
  return `TEN-${String(max+1).padStart(3,'0')}`;
}
