// ═══════════════════════════════════════════════════════════════
//  TENANT VIEWS
// ═══════════════════════════════════════════════════════════════

function renderTenantDashboard(data, t) {
  if (!t) { qs('#view').innerHTML = '<div class="notice danger">Tenant not found. Please login again.</div>'; return; }

  const pays   = data.payments.filter(p => p.tenantId === t.id);
  const curPay = pays.find(p => p.month === CURRENT_MONTH);
  const isUnpaid = !curPay || curPay.status === 'Unpaid';
  const notices  = [...data.notices].reverse().slice(0, 4);
  const today    = new Date();
  const dueDay   = 10;
  const daysLeft = dueDay - today.getDate();
  const totalPaid = pays.filter(p=>p.status==='Paid').reduce((s,p)=>s+Number(p.amount),0);

  qs('#view').innerHTML = `
  ${isUnpaid
    ? `<div class="notice danger">${icons.bell}<div><strong>Rent Unpaid — ${CURRENT_MONTH}</strong><br>${daysLeft > 0 ? `Due date mein ${daysLeft} din baqi hain (${dueDay} tarikh)` : 'Due date guzar gayi — jald pay karein aur admin se confirm karwayein'}</div></div>`
    : `<div class="notice success">${icons.receipt}<div><strong>${CURRENT_MONTH} Rent Clear!</strong><br>Shukriya — ${curPay?.date ? `${curPay.date} ko pay hua` : ''}</div></div>`
  }

  <div class="stat-grid" style="grid-template-columns:repeat(2,1fr)">
    <div class="stat-card blue">
      <div class="label">Property</div>
      <div style="font-weight:600;font-size:15px;margin-top:6px">${t.property}</div>
      <div class="sub-val">${t.unit} · ${t.unitType}</div>
    </div>
    <div class="stat-card amber">
      <div class="label">Monthly Rent</div>
      <div class="value" style="font-size:18px">${money(t.rent)}</div>
      <div class="sub-val">Due: ${dueDay}th every month</div>
    </div>
    <div class="stat-card ${isUnpaid?'red':'green'}">
      <div class="label">${CURRENT_MONTH} Status</div>
      <div class="value" style="font-size:20px">${isUnpaid?'Unpaid':'Paid'}</div>
      ${curPay?.date ? `<div class="sub-val">Paid on ${curPay.date}</div>` : ''}
    </div>
    <div class="stat-card blue">
      <div class="label">Total Paid</div>
      <div class="value" style="font-size:16px">${money(totalPaid)}</div>
      <div class="sub-val">${pays.filter(p=>p.status==='Paid').length} months clear</div>
    </div>
  </div>

  <div class="grid2" style="margin-top:14px">
    <div class="card">
      <div class="card-header"><span class="card-title">Recent Payments</span></div>
      ${pays.slice(-5).reverse().map(p=>`
        <div class="list-item">
          <div class="info"><div class="name">${p.month}</div><div class="meta">${p.date||'Not paid'} · ${p.collectedBy}</div></div>
          <div style="text-align:right"><div style="font-size:12px;font-weight:500">${money(p.amount)}</div><span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span></div>
        </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-header"><span class="card-title">Notices</span><span class="badge blue">${notices.length}</span></div>
      ${notices.length
        ? notices.map(n=>`<div class="list-item">
            <div class="info"><div class="name" style="font-size:13px;white-space:normal">${n.text}</div><div class="meta">${n.date}</div></div>
            <span class="badge ${n.priority==='high'?'unpaid':'blue'}" style="flex-shrink:0">${n.priority==='high'?'High':'Info'}</span>
          </div>`).join('')
        : '<div style="padding:16px;color:var(--text2);text-align:center;font-size:13px">No notices yet</div>'
      }
    </div>
  </div>`;
}

function renderRentalDetails(t) {
  if (!t) { qs('#view').innerHTML = '<div class="notice danger">Tenant not found</div>'; return; }

  const fields = [
    ['User ID', t.id],
    ['Mobile', t.mobile],
    ['Email', t.email],
    ['CNIC', t.cnic],
    ['Father Name', t.fatherName],
    ['Property', t.property],
    ['Unit', t.unit],
    ['Unit Type', t.unitType],
    ['Monthly Rent', money(t.rent)],
    ['Advance Paid', money(t.advance)],
    ['Agreement Date', t.agreementDate],
    ['Electric Meter', t.electricMeter],
    ['Gas Meter', t.gasMeter],
  ];

  qs('#view').innerHTML = `
  <div class="card">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
      <div class="avatar" style="width:44px;height:44px;font-size:16px">${initials(t.name)}</div>
      <div>
        <div style="font-size:17px;font-weight:600">${t.name}</div>
        <div style="color:var(--text2);font-size:13px">${t.property} · ${t.unit}</div>
      </div>
    </div>
    <div class="divider"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      ${fields.map(([k,v])=>`
      <div style="background:var(--bg3);border-radius:7px;padding:10px 12px">
        <div style="font-size:10px;color:var(--text2);text-transform:uppercase;letter-spacing:.04em;margin-bottom:3px">${k}</div>
        <div style="font-weight:500;font-size:13px;word-break:break-all">${v||'—'}</div>
      </div>`).join('')}
    </div>
  </div>`;
}

function renderTenantHistory(data, t) {
  if (!t) { qs('#view').innerHTML = '<div class="notice danger">Tenant not found</div>'; return; }

  const pays      = [...data.payments.filter(p=>p.tenantId===t.id)].reverse();
  const totalPaid = pays.filter(p=>p.status==='Paid').reduce((s,p)=>s+Number(p.amount),0);

  qs('#view').innerHTML = `
  <div class="stat-grid" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:14px">
    <div class="stat-card green"><div class="label">Total Paid</div><div class="value" style="font-size:16px">${money(totalPaid)}</div></div>
    <div class="stat-card blue"><div class="label">Months Paid</div><div class="value">${pays.filter(p=>p.status==='Paid').length}</div></div>
    <div class="stat-card amber"><div class="label">Monthly Rent</div><div class="value" style="font-size:16px">${money(t.rent)}</div></div>
  </div>

  <!-- DESKTOP TABLE -->
  <div class="card desktop-table" style="padding:0">
    <div class="table-wrap"><table>
      <thead><tr><th>Month</th><th>Amount</th><th class="hide-mobile">Date</th><th class="hide-mobile">Collected By</th><th>Status</th></tr></thead>
      <tbody>
        ${pays.map(p=>`<tr>
          <td style="font-weight:500">${p.month}</td>
          <td style="font-family:var(--mono)">${money(p.amount)}</td>
          <td class="hide-mobile">${p.date||'—'}</td>
          <td class="hide-mobile">${p.collectedBy}</td>
          <td><span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span></td>
        </tr>`).join('')}
      </tbody>
    </table></div>
  </div>

  <!-- MOBILE CARDS -->
  <div class="mobile-card-list">
    ${pays.map(p=>`<div class="m-card">
      <div class="m-card-header">
        <div class="m-card-name">${p.month}</div>
        <span class="badge ${p.status==='Paid'?'paid':'unpaid'}">${p.status}</span>
      </div>
      <div class="m-card-row"><span class="m-card-row-label">Amount</span><span style="font-family:var(--mono)">${money(p.amount)}</span></div>
      <div class="m-card-row"><span class="m-card-row-label">Date</span><span>${p.date||'—'}</span></div>
      <div class="m-card-row"><span class="m-card-row-label">Collector</span><span>${p.collectedBy}</span></div>
    </div>`).join('')}
  </div>`;
}
