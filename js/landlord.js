// ═══════════════════════════════════════════════════════════════
//  LANDLORD VIEWS
// ═══════════════════════════════════════════════════════════════

// ─── DASHBOARD ────────────────────────────────────────────────
function renderLandlordDashboard(data) {
  const m   = selectedMonth || CURRENT_MONTH;
  const mp  = data.payments.filter(p => p.month === m);
  const paid   = mp.filter(p => p.status === 'Paid');
  const unpaid = mp.filter(p => p.status === 'Unpaid');
  const totalPaid    = paid.reduce((s,p)   => s + Number(p.amount), 0);
  const totalUnpaid  = unpaid.reduce((s,p) => s + Number(p.amount), 0);
  const openComp     = data.complaints.filter(c => c.status !== 'Resolved').length;
  const unpaidTenants = data.tenants.filter(t => mp.find(p => p.tenantId===t.id && p.status==='Unpaid'));
  const recentPaid    = [...paid].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8);
  const pct = Math.round(totalPaid / ((totalPaid+totalUnpaid)||1) * 100);

  qs('#view').innerHTML = `
  <div class="month-row no-print">
    <label>Month:</label>
    <select id="month-sel" class="mini">${monthOptions(data, m)}</select>
  </div>

  <div class="stat-grid">
    <div class="stat-card blue">
      <div class="stat-icon blue">${icons.building}</div>
      <div class="label">Properties</div>
      <div class="value">${data.properties.length}</div>
      <div class="sub-val">${data.tenants.length} tenants</div>
    </div>
    <div class="stat-card green">
      <div class="stat-icon green">${icons.money}</div>
      <div class="label">Collected — ${m}</div>
      <div class="value" style="font-size:16px">${money(totalPaid)}</div>
      <div class="sub-val">${paid.length} paid</div>
    </div>
    <div class="stat-card red">
      <div class="stat-icon red">${icons.bell}</div>
      <div class="label">Remaining — ${m}</div>
      <div class="value" style="font-size:16px">${money(totalUnpaid)}</div>
      <div class="sub-val">${unpaid.length} unpaid</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-icon amber">${icons.wrench}</div>
      <div class="label">Open Complaints</div>
      <div class="value">${openComp}</div>
      <div class="sub-val">Pending</div>
    </div>
  </div>

  <!-- QUICK LOOKUP -->
  <div class="card" style="margin-bottom:14px">
    <div class="card-header">
      <span class="card-title">Quick Rent Lookup</span>
      <select id="lookup-month" class="mini">${monthOptions(data, m)}</select>
    </div>
    <div class="search-bar">
      <svg class="s-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M12 12l2 2"/></svg>
      <input id="dash-search" placeholder="Tenant name, shop number type karein..." value="${searchTerm}" autocomplete="off"/>
    </div>
    <div id="search-results"></div>
  </div>

  <div class="grid2" style="margin-bottom:14px">
    <!-- UNPAID LIST -->
    <div class="card">
      <div class="card-header">
        <span class="card-title">Unpaid This Month</span>
        <span class="badge unpaid">${unpaidTenants.length}</span>
      </div>
      <div style="max-height:220px;overflow-y:auto">
        ${unpaidTenants.length
          ? unpaidTenants.slice(0,12).map(t=>`
            <div class="list-item">
              <div class="avatar" style="width:26px;height:26px;font-size:9px;flex-shrink:0">${initials(t.name)}</div>
              <div class="info"><div class="name">${t.name}</div><div class="meta">${t.unit} · ${t.property}</div></div>
              <span class="badge unpaid">Unpaid</span>
            </div>`).join('')
          : '<div style="padding:20px;text-align:center;color:var(--text2);font-size:13px">Sab paid hai 🎉</div>'
        }
      </div>
    </div>

    <!-- PROGRESS + RECENT -->
    <div class="card">
      <div class="card-header"><span class="card-title">Collection Progress</span><span style="font-size:13px;font-weight:600;color:var(--green)">${pct}%</span></div>
      <div class="prog-bar" style="margin-bottom:14px"><div class="prog-bar-fill" style="width:${pct}%;background:var(--green)"></div></div>
      ${data.properties.map(prop => {
        const pp  = paid.filter(p=>{const t=data.tenants.find(x=>x.id===p.tenantId);return t&&t.property===prop.name;}).length;
        const pt  = data.tenants.filter(t=>t.property===prop.name).length;
        const ppct= Math.round(pp/pt*100)||0;
        return `<div style="margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
            <span>${prop.name}</span><span style="color:var(--text2)">${pp}/${pt}</span>
          </div>
          <div class="prog-bar"><div class="prog-bar-fill" style="width:${ppct}%;background:var(--accent)"></div></div>
        </div>`;
      }).join('')}
      <div class="divider"></div>
      <div style="font-size:12px;font-weight:600;margin-bottom:8px">Recent Payments</div>
      <div style="max-height:160px;overflow-y:auto">
        ${recentPaid.map(p=>{
          const t=data.tenants.find(x=>x.id===p.tenantId);
          return `<div class="list-item">
            <div class="info"><div class="name">${t?t.name:p.tenantId}</div><div class="meta">${t?t.unit:''} · ${p.date||'-'}</div></div>
            <div style="font-size:12px;font-weight:500">${money(p.amount)}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;

  // Month change
  qs('#month-sel').onchange = e => { selectedMonth = e.target.value; renderLandlordDashboard(loadData()); };
  const lookupMonthSel = qs('#lookup-month');
  if (lookupMonthSel) lookupMonthSel.onchange = e => { selectedMonth = e.target.value; renderSearch(); };

  // ── Quick Lookup ──
  function renderSearch() {
    const q   = (qs('#dash-search').value||'').trim().toLowerCase();
    const lm  = (qs('#lookup-month')||{}).value || selectedMonth;
    const el  = qs('#search-results');
    if (!q) { el.innerHTML = '<div style="color:var(--text3);font-size:12px;padding:4px 0">Name ya unit type karo...</div>'; return; }

    const filterStatus = q === 'paid' ? 'Paid' : q === 'unpaid' ? 'Unpaid' : null;
    let matches;
    if (filterStatus) {
      matches = data.tenants.filter(t => {
        const p = getPayment(data, t.id, lm);
        return (p ? p.status : 'Unpaid') === filterStatus;
      });
    } else {
      matches = data.tenants.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.unit.toLowerCase().includes(q) ||
        t.property.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }
    matches = matches.slice(0, 15);

    if (!matches.length) { el.innerHTML = '<div style="color:var(--text2);font-size:12px;padding:8px 0">Koi nahi mila</div>'; return; }

    el.innerHTML = matches.map(t => {
      const p = ensurePayment(data, t.id, lm);
      return `<div class="lookup-row">
        <div class="lookup-info">
          <div style="font-weight:600;font-size:13px">${t.name}</div>
          <div style="font-size:11px;color:var(--text2)">${t.unit} · ${t.property} · ${t.id}</div>
        </div>
        <div class="lookup-controls">
          <select class="mini s-sel" data-id="${t.id}">
            <option ${p&&p.status==='Paid'?'selected':''} value="Paid">✓ Paid</option>
            <option ${p&&p.status==='Unpaid'?'selected':''} value="Unpaid">✗ Unpaid</option>
          </select>
          <select class="mini c-sel" data-id="${t.id}">
            <option value="-" ${!p||!p.collectedBy||p.collectedBy==='-'?'selected':''}>-- Collector --</option>
            ${collectorNames(data).map(n=>`<option ${p&&p.collectedBy===n?'selected':''}>${n}</option>`).join('')}
          </select>
          <button class="btn btn-primary btn-sm upd-btn" data-id="${t.id}">Save</button>
          <button class="btn btn-ghost btn-sm rec-btn" data-id="${t.id}" title="Receipt">${icons.receipt}</button>
        </div>
      </div>`;
    }).join('');

    el.querySelectorAll('.upd-btn').forEach(btn => {
      btn.onclick = () => {
        const id  = btn.dataset.id;
        const status = el.querySelector(`.s-sel[data-id="${id}"]`).value;
        const cb     = el.querySelector(`.c-sel[data-id="${id}"]`).value;
        const d = loadData();
        updatePayment(d, id, status, cb, lm);
        const t = d.tenants.find(x=>x.id===id);
        toast(`${t?.name} — ${status}`, 'success');
        data.payments = d.payments;
        renderSearch();
      };
    });
    el.querySelectorAll('.rec-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const p  = getPayment(data, id, lm);
        const t  = data.tenants.find(x=>x.id===id);
        if (p && t) showReceipt(p, t);
        else toast('Payment record nahi mila', 'error');
      };
    });
  }

  const dashInput = qs('#dash-search');
  if (dashInput) {
    // Use 'input' on the element directly — never re-render the input itself
    dashInput.addEventListener('input', e => {
      searchTerm = e.target.value;
      renderSearch();
    });
    // autofocus on load
    setTimeout(() => { if (qs('#dash-search')) qs('#dash-search').focus(); }, 50);
    if (searchTerm) renderSearch();
  }
}

// ─── PROPERTIES ───────────────────────────────────────────────
function renderProperties(data) {
  const view = qs('#view');
  function draw() {
    view.innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
      <button class="btn btn-primary no-print" id="add-prop-btn">${icons.plus} Add Property</button>
    </div>
    <div class="grid3">
      ${data.properties.map(p => {
        const tc = data.tenants.filter(t=>t.property===p.name).length;
        const mp = data.payments.filter(pay=>pay.month===selectedMonth);
        const propPaid = mp.filter(pay=>{const t=data.tenants.find(x=>x.id===pay.tenantId);return t&&t.property===p.name&&pay.status==='Paid';}).reduce((s,pay)=>s+Number(pay.amount),0);
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
            <div>
              <div style="font-weight:600;font-size:15px">${p.name}</div>
              <div style="font-size:12px;color:var(--text2);margin-top:2px">${p.type} · ${p.address}</div>
            </div>
            <div style="display:flex;gap:5px">
              <button class="btn btn-ghost btn-sm edit-prop" data-id="${p.id}" title="Edit">${icons.edit}</button>
              <button class="btn btn-danger btn-sm del-prop" data-id="${p.id}" title="Delete">${icons.trash}</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div style="background:var(--bg3);border-radius:6px;padding:10px"><div style="font-size:10px;color:var(--text2)">Tenants</div><div style="font-size:18px;font-weight:600">${tc}</div></div>
            <div style="background:var(--bg3);border-radius:6px;padding:10px"><div style="font-size:10px;color:var(--text2)">Units</div><div style="font-size:18px;font-weight:600">${p.units}</div></div>
          </div>
          <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);font-size:12px;color:var(--text2)">
            ${selectedMonth}: <span style="color:var(--green);font-weight:500">${money(propPaid)}</span>
          </div>
          ${p.subLandlord ? `<div style="margin-top:6px;font-size:11px;color:var(--text2)">Sub-Landlord: <strong style="color:var(--text)">${p.subLandlord}</strong></div>` : ''}
        </div>`;
      }).join('')}
    </div>`;

    qs('#add-prop-btn').onclick = () => showPropModal();
    qsa('.edit-prop').forEach(b => b.addEventListener('click', () => {
      const p = data.properties.find(x=>x.id==b.dataset.id); showPropModal(p);
    }));
    qsa('.del-prop').forEach(b => b.addEventListener('click', () => {
      const p = data.properties.find(x=>x.id==b.dataset.id);
      if (!p) return;
      const tc = data.tenants.filter(t=>t.property===p.name).length;
      const msg = tc > 0
        ? `"${p.name}" mein ${tc} tenants hain. Delete karne se unka property link hata jayega. Continue?`
        : `"${p.name}" delete karna chahte hain?`;
      if (!confirm(msg)) return;
      const d = loadData();
      d.properties = d.properties.filter(x=>x.id!=b.dataset.id);
      // Optionally clear property reference from tenants
      d.tenants.forEach(t=>{ if(t.property===p.name) t.property=''; });
      saveData(d);
      data.properties=d.properties;
      data.tenants=d.tenants;
      draw();
      toast(`"${p.name}" deleted`, 'success');
    }));
  }

  function showPropModal(prop = null) {
    const colOpts = collectorNames(data).map(n=>`<option ${prop?.subLandlord===n?'selected':''}>${n}</option>`).join('');
    showModal(`<div class="modal">
      <div class="modal-header">
        <span class="modal-title">${prop?'Edit':'Add'} Property</span>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div class="form-row">
        <div class="form-field"><label>Property Name</label><input id="pn" value="${prop?.name||''}"/></div>
        <div class="form-field"><label>Type</label>
          <select id="pt"><option ${prop?.type==='Plaza'?'selected':''}>Plaza</option><option ${prop?.type==='House'?'selected':''}>House</option><option ${prop?.type==='Apartment'?'selected':''}>Apartment</option><option ${prop?.type==='Building'?'selected':''}>Building</option></select>
        </div>
      </div>
      <div class="form-row full"><div class="form-field"><label>Address</label><input id="pa" value="${prop?.address||''}"/></div></div>
      <div class="form-row">
        <div class="form-field"><label>Total Units</label><input id="pu" type="number" value="${prop?.units||1}"/></div>
        <div class="form-field"><label>Sub-Landlord (Collector)</label>
          <select id="psl"><option value="">-- None --</option>${colOpts}</select>
        </div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" id="save-prop-btn">${prop?'Update':'Add'}</button>
        <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      </div>
    </div>`);

    qs('#save-prop-btn').onclick = () => {
      const d = loadData();
      const obj = { name: qs('#pn').value.trim(), type: qs('#pt').value, address: qs('#pa').value.trim(), units: Number(qs('#pu').value)||1, subLandlord: qs('#psl').value||'' };
      if (!obj.name) { toast('Name required','error'); return; }
      if (prop) { const idx=d.properties.findIndex(x=>x.id===prop.id); d.properties[idx]={...d.properties[idx],...obj}; }
      else d.properties.push({ id: Date.now(), ...obj });
      saveData(d); closeModal(); data.properties=d.properties; draw(); toast('Saved','success');
    };
  }
  draw();
}

// ─── TENANTS ──────────────────────────────────────────────────
function renderTenants(data) {
  const view = qs('#view');
  let filter = 'all';

  function draw() {
    const q = searchTerm.toLowerCase();
    const mp = data.payments.filter(p=>p.month===selectedMonth);

    let tenants = data.tenants.filter(t => {
      const matchQ = !q || t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.unit.toLowerCase().includes(q) || (t.mobile||'').includes(q);
      const pay  = mp.find(p=>p.tenantId===t.id);
      const stat = pay?pay.status:'Unpaid';
      if (filter==='unpaid') return matchQ && stat==='Unpaid';
      if (filter==='paid')   return matchQ && stat==='Paid';
      return matchQ;
    });

    const unpaidCount = data.tenants.filter(t=>{ const p=mp.find(x=>x.tenantId===t.id); return !p||p.status==='Unpaid'; }).length;

    view.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px">
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-sm ${filter==='all'?'btn-primary':'btn-ghost'}" data-f="all">All (${data.tenants.length})</button>
        <button class="btn btn-sm ${filter==='unpaid'?'btn-primary':'btn-ghost'}" data-f="unpaid">Unpaid (${unpaidCount})</button>
        <button class="btn btn-sm ${filter==='paid'?'btn-primary':'btn-ghost'}" data-f="paid">Paid</button>
      </div>
      <div style="flex:1"></div>
      <button class="btn btn-primary btn-sm no-print" id="add-tenant-btn">${icons.plus} Add Tenant</button>
    </div>
    <div class="search-bar">
      <svg class="s-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.5"/><path d="M12 12l2 2"/></svg>
      <input id="tenant-search" placeholder="Name, ID, unit, mobile..." value="${searchTerm}"/>
    </div>

    <!-- DESKTOP TABLE -->
    <div class="card desktop-table" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Tenant</th>
          <th>Unit</th>
          <th class="hide-mobile">Property</th>
          <th class="hide-mobile">Rent</th>
          <th>${selectedMonth}</th>
          <th class="no-print">Actions</th>
        </tr></thead>
        <tbody>
          ${tenants.map(t=>{
            const pay=mp.find(p=>p.tenantId===t.id);
            const stat=pay?pay.status:'Unpaid';
            return `<tr>
              <td><div style="font-weight:500">${t.name}</div><div style="font-size:11px;color:var(--text2)">${t.id} · ${t.mobile}</div></td>
              <td>${t.unit}</td>
              <td class="hide-mobile">${t.property}</td>
              <td class="hide-mobile" style="font-family:var(--mono)">${money(t.rent)}</td>
              <td><span class="badge ${stat==='Paid'?'paid':'unpaid'}">${stat}</span></td>
              <td class="no-print"><div style="display:flex;gap:5px">
                <button class="btn btn-ghost btn-sm view-btn" data-id="${t.id}">${icons.eye}</button>
                <button class="btn btn-ghost btn-sm edit-btn" data-id="${t.id}">${icons.edit}</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
    </div>

    <!-- MOBILE CARD LIST -->
    <div class="mobile-card-list">
      ${tenants.map(t=>{
        const pay=mp.find(p=>p.tenantId===t.id);
        const stat=pay?pay.status:'Unpaid';
        return `<div class="m-card">
          <div class="m-card-header">
            <div>
              <div class="m-card-name">${t.name}</div>
              <div class="m-card-sub">${t.id} · ${t.mobile}</div>
            </div>
            <span class="badge ${stat==='Paid'?'paid':'unpaid'}">${stat}</span>
          </div>
          <div class="m-card-row"><span class="m-card-row-label">Unit</span><span>${t.unit}</span></div>
          <div class="m-card-row"><span class="m-card-row-label">Property</span><span>${t.property}</span></div>
          <div class="m-card-row"><span class="m-card-row-label">Rent</span><span style="font-family:var(--mono)">${money(t.rent)}</span></div>
          <div class="m-card-actions">
            <button class="btn btn-ghost btn-sm view-btn" data-id="${t.id}">${icons.eye} View</button>
            <button class="btn btn-ghost btn-sm edit-btn" data-id="${t.id}">${icons.edit} Edit</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

    qsa('[data-f]').forEach(b => b.addEventListener('click', ()=>{ filter=b.dataset.f; draw(); }));
    qs('#tenant-search').addEventListener('input', e=>{ searchTerm=e.target.value; draw(); });
    qs('#add-tenant-btn').onclick = () => showTenantModal(null, data);
    qsa('.view-btn').forEach(b => b.addEventListener('click',()=>{ const t=data.tenants.find(x=>x.id===b.dataset.id); showTenantDetail(t,data); }));
    qsa('.edit-btn').forEach(b => b.addEventListener('click',()=>{ const t=data.tenants.find(x=>x.id===b.dataset.id); showTenantModal(t, data); }));
  }

  function showTenantDetail(t, data) {
    const pays = [...data.payments.filter(p=>p.tenantId===t.id)].reverse();
    showModal(`<div class="modal">
      <div class="modal-header">
        <span class="modal-title">${t.name}</span>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
        <div class="avatar" style="width:38px;height:38px;font-size:14px">${initials(t.name)}</div>
        <div><div style="font-weight:600">${t.name}</div><div style="font-size:12px;color:var(--text2)">${t.property} · ${t.unit}</div></div>
        <div style="margin-left:auto"><span class="badge blue">${t.id}</span></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;margin-bottom:14px">
        ${[['Mobile',t.mobile],['CNIC',t.cnic],['Unit Type',t.unitType],['Rent',money(t.rent)],['Advance',money(t.advance)],['Agreement',t.agreementDate],['Electric',t.electricMeter],['Gas',t.gasMeter]].map(([k,v])=>`
        <div style="background:var(--bg3);border-radius:6px;padding:9px 10px">
          <div style="font-size:10px;color:var(--text2);margin-bottom:2px">${k}</div>
          <div style="font-weight:500">${v||'—'}</div>
        </div>`).join('')}
      </div>
      <div style="font-weight:600;font-size:13px;margin-bottom:8px">Payment History</div>
      ${pays.slice(0,6).map(p=>`<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border);font-size:12px">
        <span>${p.month}</span><span style="color:var(--text2)">${p.date||'—'}</span>
        <span style="color:var(--text2)">${p.collectedBy}</span>
        <span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span>
      </div>`).join('')}
      <div class="form-actions no-print">
        <button class="btn btn-ghost btn-sm" onclick="closeModal()">Close</button>
      </div>
    </div>`);
  }

  draw();
}

// ─── ADD/EDIT TENANT MODAL ────────────────────────────────────
function showTenantModal(t, data) {
  const isEdit = !!t;
  const newId  = isEdit ? t.id : generateTenantId(data);

  showModal(`<div class="modal">
    <div class="modal-header">
      <span class="modal-title">${isEdit?'Edit':'Register New'} Tenant</span>
      <button class="modal-close" onclick="closeModal()">×</button>
    </div>

    ${!isEdit ? `
    <div class="notice" style="margin-bottom:14px">
      ${icons.lock}
      <div>
        Auto-generated Login ID: <strong>${newId}</strong><br>
        <span style="font-size:12px;opacity:.85">Set a password below — share it with the tenant so they can login</span>
      </div>
    </div>` : ''}

    <div class="form-row">
      <div class="form-field"><label>Full Name *</label><input id="t-name" value="${t?.name||''}"/></div>
      <div class="form-field"><label>Father Name</label><input id="t-father" value="${t?.fatherName||''}"/></div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Mobile * (also used to login)</label><input id="t-mob" value="${t?.mobile||''}" placeholder="0300xxxxxxx"/></div>
      <div class="form-field"><label>CNIC</label><input id="t-cnic" value="${t?.cnic||''}" placeholder="35202-xxxxxxx-x"/></div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Email</label><input id="t-email" type="email" value="${t?.email||''}"/></div>
      <div class="form-field">
        <label>${isEdit ? 'Password' : 'Set Password *'}</label>
        <div class="pw-wrap">
          <input id="t-pass" type="password" value="${t?.password||''}" placeholder="${isEdit?'Leave blank to keep current':'Set a unique password'}"/>
          <button type="button" class="pw-toggle" onclick="(()=>{const i=document.getElementById('t-pass');i.type=i.type==='password'?'text':'password'})()">👁</button>
        </div>
        ${!isEdit ? `<div style="font-size:11px;color:var(--text2);margin-top:3px">Tenant will login with: <strong>${newId}</strong> or their mobile + this password</div>` : ''}
      </div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Property *</label>
        <select id="t-prop">${data.properties.map(p=>`<option ${t?.property===p.name?'selected':''}>${p.name}</option>`).join('')}</select>
      </div>
      <div class="form-field"><label>Unit *</label><input id="t-unit" value="${t?.unit||''}" placeholder="Shop 01 / Flat 05"/></div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Unit Type</label>
        <select id="t-type">
          <option ${t?.unitType==='Shop'?'selected':''}>Shop</option>
          <option ${t?.unitType==='Flat'?'selected':''}>Flat</option>
          <option ${t?.unitType==='Portion'?'selected':''}>Portion</option>
          <option ${t?.unitType==='Office'?'selected':''}>Office</option>
        </select>
      </div>
      <div class="form-field"><label>Monthly Rent *</label><input id="t-rent" type="number" value="${t?.rent||''}"/></div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Advance (PKR)</label><input id="t-adv" type="number" value="${t?.advance||''}"/></div>
      <div class="form-field"><label>Agreement Date</label><input id="t-date" type="date" value="${t?.agreementDate||''}"/></div>
    </div>
    <div class="form-row">
      <div class="form-field"><label>Electric Meter #</label><input id="t-emeter" value="${t?.electricMeter||''}"/></div>
      <div class="form-field"><label>Gas Meter #</label><input id="t-gmeter" value="${t?.gasMeter||''}"/></div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="save-tenant-btn">${isEdit?'Update':'Register Tenant'}</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>
  </div>`);

  qs('#save-tenant-btn').onclick = () => {
    const d = loadData();
    const obj = {
      name:          qs('#t-name').value.trim(),
      fatherName:    qs('#t-father').value.trim(),
      mobile:        qs('#t-mob').value.trim(),
      cnic:          qs('#t-cnic').value.trim(),
      email:         qs('#t-email').value.trim(),
      password:      qs('#t-pass').value.trim() || (isEdit ? t.password : ''),
      property:      qs('#t-prop').value,
      unit:          qs('#t-unit').value.trim(),
      unitType:      qs('#t-type').value,
      rent:          Number(qs('#t-rent').value)||0,
      advance:       Number(qs('#t-adv').value)||0,
      agreementDate: qs('#t-date').value,
      electricMeter: qs('#t-emeter').value.trim(),
      gasMeter:      qs('#t-gmeter').value.trim(),
      active: true
    };
    if (!obj.name || !obj.mobile) { toast('Name & mobile required','error'); return; }
    if (!obj.rent) { toast('Rent amount required','error'); return; }
    if (!isEdit && !obj.password) { toast('Password required — set a unique password for tenant','error'); return; }

    if (isEdit) {
      const idx = d.tenants.findIndex(x=>x.id===t.id);
      d.tenants[idx] = { ...d.tenants[idx], ...obj };
    } else {
      d.tenants.push({ id: newId, ...obj });
    }
    saveData(d);
    data.tenants  = d.tenants;
    data.payments = d.payments;
    searchTerm    = '';

    if (isEdit) {
      closeModal();
      renderTenants(data);
      toast('Tenant updated ✓', 'success');
    } else {
      // Show share modal after registration
      closeModal();
      renderTenants(data);
      _showTenantShareModal({ id: newId, ...obj }, data);
    }
  };
}

// ─── TENANT SHARE / WHATSAPP MODAL ───────────────────────────
function _showTenantShareModal(tenant, data) {
  const appUrl = window.location.href.split('?')[0];
  const guide = `🏠 *RentFlow — Tenant Login Guide*

Assalam o Alaikum ${tenant.name}!

Aapki rental details RentFlow app mein add kar di gayi hain. Neeche apni login details hain:

👤 *Aapka Naam:* ${tenant.name}
🏢 *Property:* ${tenant.property}
🚪 *Unit:* ${tenant.unit} (${tenant.unitType})
💰 *Maahana Kiraya:* PKR ${Number(tenant.rent).toLocaleString()}

━━━━━━━━━━━━━━━
🔐 *Login Details*
━━━━━━━━━━━━━━━
🆔 *User ID:* ${tenant.id}
📱 *Mobile:* ${tenant.mobile}
🔑 *Password:* ${tenant.password}

━━━━━━━━━━━━━━━
📲 *Login Kaise Karen?*
━━━━━━━━━━━━━━━
1️⃣ Browser mein yeh link open karen:
${appUrl}

2️⃣ "Tenant" button dabayein

3️⃣ Mobile number *ya* User ID (${tenant.id}) enter karen

4️⃣ Password enter karen: *${tenant.password}*

5️⃣ "Sign In as Tenant" dabayein ✅

━━━━━━━━━━━━━━━
Koi masla ho to apne landlord se raabta karen.

_Powered by RentFlow_`;

  const waMsg   = encodeURIComponent(guide);
  const waLink  = tenant.mobile
    ? `https://wa.me/92${tenant.mobile.replace(/^0/, '')}?text=${waMsg}`
    : `https://wa.me/?text=${waMsg}`;

  showModal(`<div class="modal" style="max-width:460px">
    <div class="modal-header">
      <span class="modal-title">✅ Tenant Registered!</span>
      <button class="modal-close" onclick="closeModal()">×</button>
    </div>

    <!-- Success summary -->
    <div style="background:var(--green-bg);border:1px solid rgba(34,197,94,.25);border-radius:10px;padding:14px 16px;margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="avatar" style="width:38px;height:38px;font-size:14px;flex-shrink:0">${initials(tenant.name)}</div>
        <div>
          <div style="font-weight:600;font-size:14px">${tenant.name}</div>
          <div style="font-size:12px;color:var(--text2)">${tenant.property} · ${tenant.unit}</div>
        </div>
        <span class="badge paid" style="margin-left:auto">Registered</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
        ${[
          ['User ID', tenant.id],
          ['Mobile', tenant.mobile],
          ['Password', tenant.password],
          ['Rent', `PKR ${Number(tenant.rent).toLocaleString()}`]
        ].map(([k,v])=>`<div style="background:var(--bg2);border-radius:6px;padding:8px 10px">
          <div style="font-size:10px;color:var(--text2);text-transform:uppercase;letter-spacing:.04em">${k}</div>
          <div style="font-weight:600;font-size:13px;margin-top:2px">${v}</div>
        </div>`).join('')}
      </div>
    </div>

    <!-- Login guide preview -->
    <div style="background:var(--bg3);border-radius:10px;padding:12px 14px;margin-bottom:16px;font-size:12px;color:var(--text2);line-height:1.7;max-height:140px;overflow-y:auto;border:1px solid var(--border)">
      <div style="font-weight:600;color:var(--text);margin-bottom:6px;font-size:13px">📲 WhatsApp Message Preview</div>
      <pre style="white-space:pre-wrap;font-family:inherit;font-size:11px;color:var(--text2)">${guide.slice(0,280)}...</pre>
    </div>

    <!-- Action buttons -->
    <div style="display:flex;flex-direction:column;gap:8px">
      <a href="${waLink}" target="_blank" class="btn btn-primary" style="text-decoration:none;justify-content:center;gap:10px;padding:13px;font-size:14px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Send on WhatsApp
      </a>
      <button class="btn btn-ghost" id="copy-guide-btn" style="justify-content:center;gap:8px">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M3 11H2a1 1 0 01-1-1V2a1 1 0 011-1h8a1 1 0 011 1v1"/></svg>
        Copy Message
      </button>
      <button class="btn btn-ghost" onclick="closeModal()" style="justify-content:center">Close</button>
    </div>
  </div>`);

  qs('#copy-guide-btn').onclick = () => {
    navigator.clipboard.writeText(guide).then(()=>toast('Message copied!','success')).catch(()=>{
      // fallback
      const ta = document.createElement('textarea');
      ta.value = guide; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      toast('Message copied!','success');
    });
  };
}

// ─── PAYMENTS ─────────────────────────────────────────────────
function renderPayments(data) {
  const view = qs('#view');
  function draw() {
    const m  = selectedMonth;
    const mp = data.payments.filter(p => p.month === m);

    view.innerHTML = `
    <div class="month-row no-print" style="align-items:center;flex-wrap:wrap;gap:8px">
      <label>Month:</label>
      <select id="pay-month-sel" class="mini">${monthOptions(data, m)}</select>
      <button class="btn btn-ghost btn-sm no-print" onclick="window.print()">${icons.print} Print</button>
    </div>

    <!-- SEARCH FIRST — prominent at top -->
    <div class="card" style="margin-bottom:14px">
      <div class="card-header" style="margin-bottom:8px">
        <span class="card-title">Quick Lookup</span>
        <span class="card-sub">Search name, unit, or type "paid" / "unpaid"</span>
      </div>
      <div class="search-bar">
        <svg class="s-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.5"/><path d="M12 12l2 2"/></svg>
        <input id="pay-quick-search" placeholder='Name, unit, TEN-001, "paid", "unpaid"...' value="${searchTerm}" autocomplete="off"/>
      </div>
      <div id="pay-search-results"></div>
    </div>

    <!-- DESKTOP TABLE -->
    <div class="card desktop-table" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Tenant</th><th>Unit</th><th class="hide-mobile">Amount</th>
          <th class="hide-mobile">Date</th><th class="hide-mobile">Collector</th>
          <th>Status</th><th class="no-print">Update</th>
        </tr></thead>
        <tbody>
          ${mp.map(p => {
            const t=data.tenants.find(x=>x.id===p.tenantId);
            return `<tr>
              <td><div style="font-weight:500">${t?t.name:p.tenantId}</div><div style="font-size:11px;color:var(--text2)">${p.tenantId}</div></td>
              <td>${t?t.unit:'-'}</td>
              <td class="hide-mobile" style="font-family:var(--mono)">${money(p.amount)}</td>
              <td class="hide-mobile">${p.date||'—'}</td>
              <td class="hide-mobile">${p.collectedBy}</td>
              <td><span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span></td>
              <td class="no-print"><div style="display:flex;gap:4px;flex-wrap:wrap">
                <select class="mini pay-status" data-id="${p.tenantId}">
                  <option ${p.status==='Paid'?'selected':''}>Paid</option>
                  <option ${p.status==='Unpaid'?'selected':''}>Unpaid</option>
                </select>
                <select class="mini pay-col" data-id="${p.tenantId}">
                  <option value="-" ${!p.collectedBy||p.collectedBy==='-'?'selected':''}>-- Collector --</option>
                  ${collectorNames(data).map(n=>`<option ${p.collectedBy===n?'selected':''}>${n}</option>`).join('')}
                </select>
                <button class="btn btn-primary btn-sm pay-save" data-id="${p.tenantId}">Save</button>
                <button class="btn btn-ghost btn-sm receipt-btn" data-id="${p.tenantId}" title="Receipt">${icons.receipt}</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
    </div>

    <!-- MOBILE CARD LIST -->
    <div class="mobile-card-list">
      ${mp.map(p => {
        const t=data.tenants.find(x=>x.id===p.tenantId);
        return `<div class="m-card">
          <div class="m-card-header">
            <div><div class="m-card-name">${t?t.name:p.tenantId}</div><div class="m-card-sub">${t?t.unit:''} · ${p.tenantId}</div></div>
            <span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span>
          </div>
          <div class="m-card-row"><span class="m-card-row-label">Amount</span><span style="font-family:var(--mono)">${money(p.amount)}</span></div>
          <div class="m-card-row"><span class="m-card-row-label">Date</span><span>${p.date||'—'}</span></div>
          <div class="m-card-row"><span class="m-card-row-label">Collector</span><span>${p.collectedBy}</span></div>
          <div class="m-card-actions">
            <select class="mini pay-status" data-id="${p.tenantId}">
              <option ${p.status==='Paid'?'selected':''}>Paid</option>
              <option ${p.status==='Unpaid'?'selected':''}>Unpaid</option>
            </select>
            <select class="mini pay-col" data-id="${p.tenantId}">
              <option value="-" ${!p.collectedBy||p.collectedBy==='-'?'selected':''}>-- Collector --</option>
              ${collectorNames(data).map(n=>`<option ${p.collectedBy===n?'selected':''}>${n}</option>`).join('')}
            </select>
            <button class="btn btn-primary btn-sm pay-save" data-id="${p.tenantId}">Save</button>
            <button class="btn btn-ghost btn-sm receipt-btn" data-id="${p.tenantId}">${icons.receipt}</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

    qs('#pay-month-sel').onchange = e => { selectedMonth=e.target.value; draw(); };

    function renderQuickSearch() {
      const q = (qs('#pay-quick-search')?.value || '').trim().toLowerCase();
      const el = qs('#pay-search-results');
      if (!el) return;

      // keyword filter: "paid" or "unpaid"
      const filterStatus = q === 'paid' ? 'Paid' : q === 'unpaid' ? 'Unpaid' : null;

      let matches;
      if (!q) {
        // show nothing when empty — hint text
        el.innerHTML = '<div style="color:var(--text3);font-size:12px;padding:4px 0">Type name, unit, TEN-001 — or type "paid"/"unpaid" to filter</div>';
        return;
      } else if (filterStatus) {
        // filter by payment status for this month
        matches = data.tenants.filter(t => {
          const p = getPayment(data, t.id, m);
          const st = p ? p.status : 'Unpaid';
          return st === filterStatus;
        });
      } else {
        matches = data.tenants.filter(t =>
          (t.name || '').toLowerCase().includes(q) ||
          (t.unit || '').toLowerCase().includes(q) ||
          (t.property || '').toLowerCase().includes(q) ||
          (t.id || '').toLowerCase().includes(q)
        );
      }
      matches = matches.slice(0, 15);

      if (!matches.length) {
        el.innerHTML = '<div style="color:var(--text2);font-size:12px;padding:8px 0">Koi tenant nahi mila</div>';
        return;
      }

      el.innerHTML = matches.map(t => {
        const p = ensurePayment(data, t.id, m);
        return `<div class="lookup-row">
          <div class="lookup-info">
            <div style="font-weight:600;font-size:13px">${t.name}</div>
            <div style="font-size:11px;color:var(--text2)">${t.unit} · ${t.property} · ${t.id}</div>
          </div>
          <div class="lookup-controls">
            <select class="mini quick-status" data-id="${t.id}">
              <option ${p&&p.status==='Paid'?'selected':''} value="Paid">✓ Paid</option>
              <option ${p&&p.status==='Unpaid'?'selected':''} value="Unpaid">✗ Unpaid</option>
            </select>
            <select class="mini quick-col" data-id="${t.id}">
              <option value="-" ${!p||!p.collectedBy||p.collectedBy==='-'?'selected':''}>-- Collector --</option>
              ${collectorNames(data).map(n=>`<option ${p&&p.collectedBy===n?'selected':''}>${n}</option>`).join('')}
            </select>
            <span class="badge ${p&&p.status==='Paid'?'paid':'unpaid'} qs-badge" style="flex-shrink:0">${p?p.status:'Unpaid'}</span>
            <button class="btn btn-primary btn-sm quick-save" data-id="${t.id}">Save</button>
          </div>
        </div>`;
      }).join('');

      el.querySelectorAll('.quick-save').forEach(btn => {
        btn.onclick = () => {
          const row    = btn.closest('.lookup-row');
          const id     = btn.dataset.id;
          const status = row.querySelector('.quick-status').value;
          const cb     = row.querySelector('.quick-col').value;
          if (status === 'Paid' && (!cb || cb === '-')) {
            toast('Collector select karna zaroori hai!', 'error'); return;
          }
          const d = loadData();
          updatePayment(d, id, status, cb, m);
          const t = d.tenants.find(x=>x.id===id);
          data.payments = d.payments;
          toast(`${t?.name} — ${status}`, 'success');
          const badge = row.querySelector('.qs-badge');
          if (badge) { badge.className = `badge ${status==='Paid'?'paid':'unpaid'} qs-badge`; badge.textContent=status; }
        };
      });
    }

    const quickInput = qs('#pay-quick-search');
    if (quickInput) {
      quickInput.addEventListener('input', e => {
        searchTerm = e.target.value;
        renderQuickSearch();
      });
      // autofocus
      setTimeout(() => { if (qs('#pay-quick-search')) qs('#pay-quick-search').focus(); }, 50);
      renderQuickSearch();
    }

    qsa('.pay-save').forEach(btn => {
      btn.onclick = () => {
        const wrap      = btn.closest('tr') || btn.closest('.m-card');
        const id        = btn.dataset.id;
        const statusSel = wrap ? wrap.querySelector('.pay-status') : document.querySelector(`.pay-status[data-id="${id}"]`);
        const colSel    = wrap ? wrap.querySelector('.pay-col')    : document.querySelector(`.pay-col[data-id="${id}"]`);
        const status    = statusSel ? statusSel.value : 'Paid';
        const cb        = colSel    ? colSel.value    : '';
        if (status === 'Paid' && (!cb || cb === '-')) {
          toast('Collector select karna zaroori hai!', 'error'); return;
        }
        const d = loadData();
        updatePayment(d, id, status, cb, m);
        const t = d.tenants.find(x=>x.id===id);
        toast(`${t?.name} — ${status}`, 'success');
        data.payments=d.payments;
        draw();
      };
    });
    qsa('.receipt-btn').forEach(btn => {
      btn.onclick = () => {
        const p = mp.find(x=>x.tenantId===btn.dataset.id);
        const t = data.tenants.find(x=>x.id===btn.dataset.id);
        if (p&&t) showReceipt(p,t); else toast('Record nahi mila','error');
      };
    });
  }
  draw();
}

// ─── REPORTS ──────────────────────────────────────────────────
function renderReports(data) {
  const months = monthList(data).reverse();
  const monthlyData = months.map(m => {
    const mp = data.payments.filter(p=>p.month===m);
    const paidList   = mp.filter(p=>p.status==='Paid');
    const unpaidList = mp.filter(p=>p.status==='Unpaid');
    return {
      month: m,
      paid:       paidList.reduce((s,p)=>s+Number(p.amount),0),
      unpaid:     unpaidList.reduce((s,p)=>s+Number(p.amount),0),
      paidCount:  paidList.length,
      unpaidCount: unpaidList.length,
    };
  });
  const totalRev  = monthlyData.reduce((s,m)=>s+m.paid,0);
  const totalExp  = data.expenses.reduce((s,e)=>s+Number(e.amount),0);
  const netProfit = totalRev - totalExp;
  const avgMonthly = Math.round(totalRev/(monthlyData.length||1));
  const bestMonth  = [...monthlyData].sort((a,b)=>b.paid-a.paid)[0];
  const worstMonth = [...monthlyData].filter(m=>m.paidCount>0).sort((a,b)=>a.paid-b.paid)[0];
  const collectionRates = monthlyData.map(m=>Math.round(m.paid/((m.paid+m.unpaid)||1)*100));
  const avgRate = Math.round(collectionRates.reduce((s,r)=>s+r,0)/(collectionRates.length||1));

  // generate analytics tips
  const tips = [];
  if (avgRate < 80) tips.push({ icon:'⚠️', color:'var(--amber)', text: `Collection rate ${avgRate}% hai — 80% se kam. Unpaid tenants ko reminder bhejein.` });
  else tips.push({ icon:'✅', color:'var(--green)', text: `Collection rate ${avgRate}% — acha performance! Target: 95%+` });
  if (netProfit < 0) tips.push({ icon:'📉', color:'var(--red)', text: `Net loss ho raha hai (${money(Math.abs(netProfit))}). Expenses review karein.` });
  else tips.push({ icon:'💰', color:'var(--green)', text: `Net profit ${money(netProfit)} — expenses control mein hain.` });
  if (bestMonth) tips.push({ icon:'🏆', color:'var(--accent)', text: `Best month: ${bestMonth.month} — ${money(bestMonth.paid)} collected (${Math.round(bestMonth.paid/((bestMonth.paid+bestMonth.unpaid)||1)*100)}% rate).` });
  if (worstMonth && worstMonth.month !== bestMonth?.month) tips.push({ icon:'📊', color:'var(--text2)', text: `Lowest collection: ${worstMonth.month} — identify which tenants defaulted that month.` });
  const totalUnpaidEver = monthlyData.reduce((s,m)=>s+m.unpaid,0);
  if (totalUnpaidEver > 0) tips.push({ icon:'💡', color:'var(--amber)', text: `Total uncollected ever: ${money(totalUnpaidEver)}. Consider late fee policy to improve on-time payments.` });

  qs('#view').innerHTML = `
  <!-- OVERALL STATS -->
  <div class="stat-grid" style="margin-bottom:14px">
    <div class="stat-card green"><div class="label">Total Revenue</div><div class="value" style="font-size:16px">${money(totalRev)}</div><div class="sub-val">${months.length} months</div></div>
    <div class="stat-card red"><div class="label">Total Expenses</div><div class="value" style="font-size:16px">${money(totalExp)}</div></div>
    <div class="stat-card ${netProfit>=0?'green':'red'}"><div class="label">Net Profit</div><div class="value" style="font-size:16px">${money(netProfit)}</div></div>
    <div class="stat-card blue"><div class="label">Avg Monthly</div><div class="value" style="font-size:16px">${money(avgMonthly)}</div><div class="sub-val">Avg rate: ${avgRate}%</div></div>
  </div>

  <!-- ANALYTICS TIPS -->
  <div class="card" style="margin-bottom:14px">
    <div class="card-header"><span class="card-title">📊 Analytics Insights</span></div>
    ${tips.map(tip=>`
      <div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
        <span style="font-size:16px;flex-shrink:0">${tip.icon}</span>
        <span style="font-size:13px;color:var(--text2);line-height:1.5">${tip.text}</span>
      </div>`).join('')}
  </div>

  <!-- CHARTS -->
  <div class="grid2" style="margin-bottom:14px">
    <div class="card"><div class="card-header"><span class="card-title">Monthly Trend</span></div><div class="chart-wrap"><canvas id="trend-chart"></canvas></div></div>
    <div class="card"><div class="card-header"><span class="card-title">Property Split</span></div><div class="chart-wrap"><canvas id="prop-chart"></canvas></div></div>
  </div>

  <!-- PER MONTH DETAILED REPORT -->
  <div class="card" style="margin-bottom:14px">
    <div class="card-header">
      <span class="card-title">Month-wise Detailed Report</span>
      <select id="report-month-sel" class="mini">${monthOptions(data, selectedMonth)}</select>
    </div>
    <div id="month-detail-report"></div>
  </div>

  <!-- SUMMARY TABLE -->
  <div class="card" style="padding:0">
    <div class="card-header" style="padding:14px 16px 0"><span class="card-title">All Months Summary</span></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Month</th><th>Collected</th><th>Remaining</th><th class="hide-mobile">Paid</th><th class="hide-mobile">Unpaid</th><th>Rate</th></tr></thead>
      <tbody>
        ${[...monthlyData].reverse().map(m=>{
          const pct=Math.round(m.paid/((m.paid+m.unpaid)||1)*100);
          return `<tr>
            <td style="font-weight:500">${m.month}</td>
            <td style="color:var(--green);font-family:var(--mono)">${money(m.paid)}</td>
            <td style="color:var(--red);font-family:var(--mono)">${money(m.unpaid)}</td>
            <td class="hide-mobile"><span class="badge paid">${m.paidCount}</span></td>
            <td class="hide-mobile"><span class="badge unpaid">${m.unpaidCount}</span></td>
            <td>
              <div style="display:flex;align-items:center;gap:6px">
                <div class="prog-bar" style="flex:1;min-width:40px"><div class="prog-bar-fill" style="width:${pct}%;background:${pct>=80?'var(--green)':pct>=60?'var(--amber)':'var(--red)'}"></div></div>
                <span style="font-size:11px;min-width:30px">${pct}%</span>
              </div>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table></div>
  </div>`;

  function renderMonthDetail(m) {
    const mp = data.payments.filter(p=>p.month===m);
    const paidList   = mp.filter(p=>p.status==='Paid');
    const unpaidList = mp.filter(p=>p.status==='Unpaid');
    const totalP = paidList.reduce((s,p)=>s+Number(p.amount),0);
    const totalU = unpaidList.reduce((s,p)=>s+Number(p.amount),0);
    const el = qs('#month-detail-report');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-grid" style="grid-template-columns:1fr 1fr 1fr;margin:10px 0">
        <div style="background:var(--bg3);border-radius:8px;padding:12px;text-align:center">
          <div style="font-size:11px;color:var(--text2)">Collected</div>
          <div style="font-size:16px;font-weight:600;color:var(--green)">${money(totalP)}</div>
          <div style="font-size:11px;color:var(--text2)">${paidList.length} tenants</div>
        </div>
        <div style="background:var(--bg3);border-radius:8px;padding:12px;text-align:center">
          <div style="font-size:11px;color:var(--text2)">Remaining</div>
          <div style="font-size:16px;font-weight:600;color:var(--red)">${money(totalU)}</div>
          <div style="font-size:11px;color:var(--text2)">${unpaidList.length} tenants</div>
        </div>
        <div style="background:var(--bg3);border-radius:8px;padding:12px;text-align:center">
          <div style="font-size:11px;color:var(--text2)">Collection Rate</div>
          <div style="font-size:16px;font-weight:600;color:var(--accent)">${Math.round(totalP/((totalP+totalU)||1)*100)}%</div>
        </div>
      </div>
      ${unpaidList.length ? `
      <div style="font-size:12px;font-weight:600;color:var(--red);margin:10px 0 6px">Unpaid Tenants — ${m}</div>
      ${unpaidList.map(p=>{const t=data.tenants.find(x=>x.id===p.tenantId); return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:12px">
          <div><div style="font-weight:500">${t?t.name:p.tenantId}</div><div style="color:var(--text2)">${t?t.unit:''} · ${t?t.property:''}</div></div>
          <span style="color:var(--red);font-family:var(--mono)">${money(p.amount)}</span>
        </div>`}).join('')}` : `<div style="padding:16px;text-align:center;color:var(--green);font-size:13px">All paid in ${m} 🎉</div>`}`;
  }

  qs('#report-month-sel').onchange = e => { selectedMonth=e.target.value; renderMonthDetail(e.target.value); };
  renderMonthDetail(selectedMonth);

  setTimeout(() => {
    const c1 = qs('#trend-chart');
    if (c1) new Chart(c1, { type:'bar', data:{
      labels: monthlyData.map(m=>m.month),
      datasets:[
        { label:'Collected', data:monthlyData.map(m=>m.paid),   backgroundColor:'rgba(34,197,94,0.7)', borderRadius:4 },
        { label:'Remaining', data:monthlyData.map(m=>m.unpaid), backgroundColor:'rgba(244,63,94,0.5)', borderRadius:4 }
      ]},
      options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ labels:{ color:'#8b90a7', font:{size:10} }}}, scales:{ x:{ticks:{color:'#8b90a7',font:{size:10}},grid:{color:'rgba(255,255,255,0.04)'}}, y:{ticks:{color:'#8b90a7',font:{size:10},callback:v=>'PKR '+Number(v).toLocaleString()},grid:{color:'rgba(255,255,255,0.04)'}}}}
    });
    const c2 = qs('#prop-chart');
    if (c2) {
      const propData = data.properties.map(p => ({ name:p.name, amt:data.payments.filter(pay=>{const t=data.tenants.find(x=>x.id===pay.tenantId);return t&&t.property===p.name&&pay.status==='Paid';}).reduce((s,pay)=>s+Number(pay.amount),0) }));
      new Chart(c2, { type:'doughnut', data:{ labels:propData.map(p=>p.name), datasets:[{ data:propData.map(p=>p.amt), backgroundColor:['rgba(108,127,255,0.8)','rgba(34,197,94,0.8)','rgba(245,158,11,0.8)'], borderWidth:0 }]}, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom', labels:{ color:'#8b90a7', font:{size:10}, padding:10 }}}}});
    }
  }, 80);
}

// ─── EXPENSES ─────────────────────────────────────────────────
function renderExpenses(data) {
  const view = qs('#view');
  function draw() {
    const total = data.expenses.reduce((s,e)=>s+Number(e.amount),0);
    const cats  = {};
    data.expenses.forEach(e=>{ cats[e.category]=(cats[e.category]||0)+Number(e.amount); });
    const catColors = { Repair:'var(--red)', Utility:'var(--accent)', Cleaning:'var(--green)', Other:'var(--amber)' };

    view.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px">
      <div class="stat-card" style="flex:1;min-width:160px;max-width:240px"><div class="label">Total Expenses</div><div class="value" style="font-size:18px;color:var(--red)">${money(total)}</div></div>
      <button class="btn btn-primary no-print" id="add-exp-btn">${icons.plus} Add Expense</button>
    </div>
    <div class="grid2" style="margin-bottom:14px">
      <div class="card"><div class="card-header"><span class="card-title">By Category</span></div>
        ${Object.entries(cats).map(([cat,amt])=>`<div class="exp-row"><div class="exp-dot" style="background:${catColors[cat]||'var(--text2)'}"></div><div style="flex:1;font-size:13px">${cat}</div><div style="font-weight:500;font-family:var(--mono);font-size:13px">${money(amt)}</div></div>`).join('')}
      </div>
      <div class="card"><div class="card-header"><span class="card-title">By Property</span></div>
        ${data.properties.map(p=>{ const amt=data.expenses.filter(e=>e.propertyName===p.name).reduce((s,e)=>s+Number(e.amount),0); return `<div class="exp-row"><div class="exp-dot" style="background:var(--accent)"></div><div style="flex:1;font-size:13px">${p.name}</div><div style="font-weight:500;font-family:var(--mono);font-size:13px">${money(amt)}</div></div>`; }).join('')}
      </div>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th class="hide-mobile">Property</th><th>Category</th><th>Description</th><th>Amount</th><th class="no-print">Del</th></tr></thead>
        <tbody>
          ${[...data.expenses].reverse().map(e=>`<tr>
            <td>${e.date}</td><td class="hide-mobile">${e.propertyName}</td>
            <td><span class="badge" style="background:var(--bg3);color:var(--text2)">${e.category}</span></td>
            <td>${e.description}</td>
            <td style="font-family:var(--mono);color:var(--red)">${money(e.amount)}</td>
            <td class="no-print"><button class="btn btn-danger btn-sm del-exp" data-id="${e.id}">${icons.trash}</button></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>`;

    qs('#add-exp-btn').onclick = () => showExpModal();
    qsa('.del-exp').forEach(b => b.onclick = () => {
      if (!confirm('Delete this expense?')) return;
      const d = loadData(); d.expenses=d.expenses.filter(e=>e.id!=b.dataset.id); saveData(d); data.expenses=d.expenses; draw(); toast('Deleted');
    });
  }

  function showExpModal() {
    showModal(`<div class="modal">
      <div class="modal-header"><span class="modal-title">Add Expense</span><button class="modal-close" onclick="closeModal()">×</button></div>
      <div class="form-row">
        <div class="form-field"><label>Property</label><select id="e-prop">${data.properties.map(p=>`<option>${p.name}</option>`).join('')}</select></div>
        <div class="form-field"><label>Category</label><select id="e-cat"><option>Repair</option><option>Utility</option><option>Cleaning</option><option>Other</option></select></div>
      </div>
      <div class="form-row"><div class="form-field"><label>Description</label><input id="e-desc"/></div><div class="form-field"><label>Amount (PKR)</label><input id="e-amt" type="number"/></div></div>
      <div class="form-row full"><div class="form-field"><label>Date</label><input id="e-date" type="date" value="${CURRENT_DATE}"/></div></div>
      <div class="form-actions"><button class="btn btn-primary" id="save-exp-btn">Add</button><button class="btn btn-ghost" onclick="closeModal()">Cancel</button></div>
    </div>`);
    qs('#save-exp-btn').onclick = () => {
      const d=loadData();
      const obj={id:Date.now(),propertyName:qs('#e-prop').value,category:qs('#e-cat').value,description:qs('#e-desc').value.trim(),amount:Number(qs('#e-amt').value)||0,date:qs('#e-date').value};
      if(!obj.description||!obj.amount){toast('Fill all fields','error');return;}
      d.expenses.push(obj);saveData(d);closeModal();data.expenses=d.expenses;draw();toast('Added','success');
    };
  }
  draw();
}

// ─── COLLECTORS / SUB-LANDLORDS ───────────────────────────────
function renderCollectors(data) {
  const view = qs('#view');
  function draw() {
    view.innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
      <button class="btn btn-primary" id="add-col-btn">${icons.plus} Add Sub-Landlord</button>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr><th>ID</th><th>Name</th><th class="hide-mobile">Mobile</th><th>Role</th><th class="no-print">Actions</th></tr></thead>
        <tbody>
          ${data.collectors.map(c=>`<tr>
            <td style="font-family:var(--mono);color:var(--text2)">${c.id||'—'}</td>
            <td style="font-weight:500">${c.name}</td>
            <td class="hide-mobile">${c.mobile||'—'}</td>
            <td><span class="badge blue">${c.role||'collector'}</span></td>
            <td class="no-print"><div style="display:flex;gap:5px">
              <button class="btn btn-ghost btn-sm edit-col" data-id="${c.id}">${icons.edit}</button>
              <button class="btn btn-danger btn-sm del-col" data-id="${c.id}">${icons.trash}</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>`;

    qs('#add-col-btn').onclick = () => showColModal();
    qsa('.edit-col').forEach(b => b.onclick = () => { const c=data.collectors.find(x=>x.id===b.dataset.id); showColModal(c); });
    qsa('.del-col').forEach(b => b.onclick = () => {
      if (!confirm('Delete?')) return;
      const d=loadData(); d.collectors=d.collectors.filter(c=>c.id!==b.dataset.id); saveData(d); data.collectors=d.collectors; draw(); toast('Deleted');
    });
  }

  function showColModal(c=null) {
    showModal(`<div class="modal">
      <div class="modal-header"><span class="modal-title">${c?'Edit':'Add'} Sub-Landlord</span><button class="modal-close" onclick="closeModal()">×</button></div>
      <div class="form-row"><div class="form-field"><label>Name *</label><input id="c-name" value="${c?.name||''}"/></div><div class="form-field"><label>Mobile</label><input id="c-mob" value="${c?.mobile||''}"/></div></div>
      <div class="form-row full"><div class="form-field"><label>Role</label><select id="c-role"><option ${c?.role==='collector'?'selected':''}>collector</option><option ${c?.role==='manager'?'selected':''}>manager</option></select></div></div>
      <div class="form-actions"><button class="btn btn-primary" id="save-col-btn">${c?'Update':'Add'}</button><button class="btn btn-ghost" onclick="closeModal()">Cancel</button></div>
    </div>`);
    qs('#save-col-btn').onclick = () => {
      const d=loadData();
      const obj={name:qs('#c-name').value.trim(),mobile:qs('#c-mob').value.trim(),role:qs('#c-role').value};
      if(!obj.name){toast('Name required','error');return;}
      if(c){const idx=d.collectors.findIndex(x=>x.id===c.id);d.collectors[idx]={...d.collectors[idx],...obj};}
      else d.collectors.push({id:`COL-${String(d.collectors.length+1).padStart(2,'0')}`,...obj});
      saveData(d);closeModal();data.collectors=d.collectors;draw();toast('Saved','success');
    };
  }
  draw();
}

// ─── COMPLAINTS (LANDLORD) ────────────────────────────────────
function renderComplaints(data, role, tenant = null) {
  const view = qs('#view');
  function draw() {
    const complaints = role==='landlord' ? data.complaints : data.complaints.filter(c=>c.tenantId===tenant?.id);
    view.innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
      <button class="btn btn-primary btn-sm no-print" id="add-comp-btn">${icons.plus} ${role==='landlord'?'Add Request':'Submit Complaint'}</button>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Date</th>
          ${role==='landlord'?'<th>Tenant</th><th class="hide-mobile">Unit</th>':''}
          <th>Subject</th>
          <th class="hide-mobile">Details</th>
          <th>Status</th>
          ${role==='landlord'?'<th class="no-print">Update</th>':''}
        </tr></thead>
        <tbody>
          ${complaints.length
            ? complaints.map(c=>`<tr>
                <td style="font-size:12px">${c.date}</td>
                ${role==='landlord'?`<td style="font-weight:500">${c.tenantName}</td><td class="hide-mobile">${c.unit}</td>`:''}
                <td style="font-weight:500">${c.subject}</td>
                <td class="hide-mobile" style="color:var(--text2);font-size:12px;max-width:180px">${c.description}</td>
                <td><span class="badge ${c.status==='Resolved'?'resolved':c.status==='In Progress'?'progress':'pending'}">${c.status}</span></td>
                ${role==='landlord'?`<td class="no-print">
                  <div style="display:flex;gap:4px">
                    <select class="mini comp-status" data-id="${c.id}">
                      <option ${c.status==='Pending'?'selected':''}>Pending</option>
                      <option ${c.status==='In Progress'?'selected':''}>In Progress</option>
                      <option ${c.status==='Resolved'?'selected':''}>Resolved</option>
                    </select>
                    <button class="btn btn-primary btn-sm upd-comp" data-id="${c.id}">Save</button>
                  </div>
                </td>`:''}
              </tr>`)
            .join('')
            : `<tr><td colspan="8" style="text-align:center;color:var(--text2);padding:28px">No records yet</td></tr>`
          }
        </tbody>
      </table></div>
    </div>`;

    qs('#add-comp-btn').onclick = () => showCompModal();
    if (role === 'landlord') {
      qsa('.upd-comp').forEach(b => {
        b.onclick = () => {
          const d=loadData();
          const c=d.complaints.find(x=>x.id==b.dataset.id);
          if(c) c.status=document.querySelector(`.comp-status[data-id="${b.dataset.id}"]`).value;
          saveData(d); data.complaints=d.complaints; draw(); toast('Updated','success');
        };
      });
    }
  }

  function showCompModal() {
    showModal(`<div class="modal">
      <div class="modal-header"><span class="modal-title">Submit Complaint / Request</span><button class="modal-close" onclick="closeModal()">×</button></div>
      ${role==='landlord'?`<div class="form-row full"><div class="form-field"><label>Tenant</label>
        <select id="c-ten">${data.tenants.map(t=>`<option value="${t.id}">${t.name} — ${t.unit}</option>`).join('')}</select>
      </div></div>`:''}
      <div class="form-row full"><div class="form-field"><label>Subject *</label><input id="c-subj" placeholder="Short description..."/></div></div>
      <div class="form-row full"><div class="form-field"><label>Details</label><textarea id="c-desc" placeholder="Masla detail mein batayein..."></textarea></div></div>
      <div class="form-actions"><button class="btn btn-primary" id="save-comp-btn">Submit</button><button class="btn btn-ghost" onclick="closeModal()">Cancel</button></div>
    </div>`);
    qs('#save-comp-btn').onclick = () => {
      const d=loadData();
      let t;
      if(role==='tenant') t=tenant;
      else { const tid=qs('#c-ten').value; t=d.tenants.find(x=>x.id===tid); }
      if(!t){toast('Tenant not found','error');return;}
      const obj={id:Date.now(),tenantId:t.id,tenantName:t.name,unit:t.unit,property:t.property,subject:qs('#c-subj').value.trim(),description:qs('#c-desc').value.trim(),date:CURRENT_DATE,status:'Pending'};
      if(!obj.subject){toast('Subject required','error');return;}
      d.complaints.push(obj);saveData(d);closeModal();data.complaints=d.complaints;draw();toast('Submitted','success');
    };
  }
  draw();
}

// ─── NOTICES ──────────────────────────────────────────────────
function renderNotices(data, role) {
  const view = qs('#view');
  function draw() {
    view.innerHTML = `
    ${role==='landlord'?`<div class="card" style="margin-bottom:14px">
      <div class="card-header"><span class="card-title">Post Notice</span></div>
      <div class="form-row full"><div class="form-field"><label>Notice Text *</label><textarea id="notice-txt" placeholder="Tenants ke liye zaroori notice..."></textarea></div></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap">
        <select id="notice-priority" class="mini"><option value="normal">Normal</option><option value="high">High Priority</option></select>
        <button class="btn btn-primary" id="post-notice-btn">Post Notice</button>
      </div>
    </div>`:''}
    <div class="card" style="padding:0">
      <div class="table-wrap"><table>
        <thead><tr><th>Date</th><th>Priority</th><th>Notice</th>${role==='landlord'?'<th class="no-print">Del</th>':''}</tr></thead>
        <tbody>
          ${[...data.notices].reverse().map(n=>`<tr>
            <td style="font-size:12px;white-space:nowrap">${n.date}</td>
            <td><span class="badge ${n.priority==='high'?'unpaid':'blue'}">${n.priority==='high'?'High':'Normal'}</span></td>
            <td style="font-size:13px">${n.text}</td>
            ${role==='landlord'?`<td class="no-print"><button class="btn btn-danger btn-sm del-notice" data-id="${n.id}">${icons.trash}</button></td>`:''}
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>`;

    if (role==='landlord') {
      qs('#post-notice-btn').onclick = () => {
        const txt=qs('#notice-txt').value.trim(); const prio=qs('#notice-priority').value;
        if(!txt){toast('Notice text required','error');return;}
        const d=loadData(); d.notices.push({id:Date.now(),text:txt,date:CURRENT_DATE,priority:prio});
        saveData(d);data.notices=d.notices;qs('#notice-txt').value='';draw();toast('Posted','success');
      };
      qsa('.del-notice').forEach(b=>b.onclick=()=>{
        if(!confirm('Delete?'))return;
        const d=loadData();d.notices=d.notices.filter(n=>n.id!=b.dataset.id);
        saveData(d);data.notices=d.notices;draw();toast('Deleted');
      });
    }
  }
  draw();
}
