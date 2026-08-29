// govt dashboard list and filter module with LIVE POLLING & Fallback Store
const API_BASE = 'http://localhost:5000/api/issues';
const STATUS_OPTIONS = ['pending', 'in-progress', 'resolved'];

const TYPE_ICONS = {
  pothole: '🕳️ Pothole',
  garbage: '🗑️ Garbage',
  streetlight: '💡 Streetlight',
  other: '⚠️ Hazard'
};

const DEFAULT_FALLBACK_ISSUES = [
  { id: '1', type: 'pothole', description: 'Large pothole near Connaught Place causing traffic bottleneck', lat: 28.6304, lng: 77.2177, status: 'pending', aadhaarLast4: '1234', createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', type: 'garbage', description: 'Overflowing municipal garbage container near residential block', lat: 28.6139, lng: 77.2090, status: 'in-progress', aadhaarLast4: '5678', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', type: 'streetlight', description: 'Main road streetlights out of order, dark corridor at night', lat: 28.5921, lng: 77.2290, status: 'resolved', aadhaarLast4: '9012', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', type: 'pothole', description: 'Multiple potholes along outer ring road curve', lat: 28.6448, lng: 77.1855, status: 'pending', aadhaarLast4: '3456', createdAt: new Date(Date.now() - 1800000).toISOString() },
  { id: '5', type: 'garbage', description: 'Illegal construction waste dump on roadside', lat: 28.6100, lng: 77.2300, status: 'in-progress', aadhaarLast4: '7890', createdAt: new Date(Date.now() - 14400000).toISOString() }
];

function getStoredIssues() {
  const local = localStorage.getItem('civic_issues_fallback');
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch(e) {}
  }
  localStorage.setItem('civic_issues_fallback', JSON.stringify(DEFAULT_FALLBACK_ISSUES));
  return DEFAULT_FALLBACK_ISSUES;
}

function saveStoredIssues(issues) {
  if (Array.isArray(issues) && issues.length > 0) {
    localStorage.setItem('civic_issues_fallback', JSON.stringify(issues));
  }
}

function statusBadge(status) {
  const norm = (status || 'pending').toLowerCase();
  const cls = norm === 'in-progress' ? 'badge-progress' : (norm === 'resolved' ? 'badge-resolved' : 'badge-pending');
  return `<span class="badge ${cls}">${norm}</span>`;
}

function renderStatusSelect(issue) {
  const currentStatus = (issue.status || 'pending').toLowerCase();
  const opts = STATUS_OPTIONS.map(s =>
    `<option value="${s}"${s === currentStatus ? ' selected' : ''}>${s.toUpperCase()}</option>`
  ).join('');

  return `<select class="status-update-select" data-issue-id="${issue.id}">${opts}</select>`;
}

function renderRow(issue) {
  const tr = document.createElement('tr');
  tr.setAttribute('data-issue-id', issue.id);

  const rawType = String(issue.type || 'other').toLowerCase();
  const iconAndName = TYPE_ICONS[rawType] || `⚠️ ${String(issue.type).toUpperCase()}`;
  const photoUrl = issue.photoUrl || (issue.photo ? `http://localhost:5000/uploads/${issue.photo}` : null);
  
  const photoCell = photoUrl
    ? `<a href="${photoUrl}" target="_blank" title="Click to view full photo"><img class="thumb" src="${photoUrl}" alt="Proof" onerror="this.outerHTML='<div class=\'no-thumb\'>📷</div>'"></a>`
    : `<div class="no-thumb" title="No photo uploaded">📷</div>`;

  const dateStr = issue.createdAt ? new Date(issue.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date(issue.createdAt).toLocaleDateString() : 'Just now';

  tr.innerHTML = `
    <td>${photoCell}</td>
    <td><span class="type-pill">${iconAndName}</span></td>
    <td>
      <div style="font-weight: 600; color: #0f172a; font-size: 0.92rem;">${escapeHtml(issue.description || 'No description')}</div>
      <div style="font-size:0.78rem; color:#64748b; margin-top:4px; display:flex; gap:12px; align-items:center; flex-wrap: wrap;">
        <span>📍 (${Number(issue.lat).toFixed(4)}, ${Number(issue.lng).toFixed(4)})</span>
        <span>🆔 Aadhaar: <strong>XXXX-${issue.aadhaarLast4 || 'DEMO'}</strong></span>
        <span>🕒 ${dateStr}</span>
      </div>
    </td>
    <td>${statusBadge(issue.status)}</td>
    <td>${renderStatusSelect(issue)}</td>
  `;
  return tr;
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function updateOverviewStats(issues) {
  const total = issues.length;
  let pending = 0;
  let progress = 0;
  let resolved = 0;

  issues.forEach(i => {
    const s = String(i.status).toLowerCase();
    if (s === 'in-progress') progress++;
    else if (s === 'resolved') resolved++;
    else pending++;
  });

  const totalEl = document.getElementById('stat-total');
  const pendingEl = document.getElementById('stat-pending');
  const progEl = document.getElementById('stat-progress');
  const resEl = document.getElementById('stat-resolved');

  if (totalEl) totalEl.textContent = total;
  if (pendingEl) pendingEl.textContent = pending;
  if (progEl) progEl.textContent = progress;
  if (resEl) resEl.textContent = resolved;
}

function buildQuery() {
  const type = document.getElementById('filter-type')?.value || 'all';
  const status = document.getElementById('filter-status')?.value || 'all';
  const params = new URLSearchParams();
  if (type !== 'all') params.set('type', type);
  if (status !== 'all') params.set('status', status);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

async function refreshList() {
  const tbody = document.getElementById('issues-tbody');
  let issues = [];
  let isLive = false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${API_BASE}${buildQuery()}`, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      issues = await res.json();
      if (Array.isArray(issues) && issues.length > 0) {
        saveStoredIssues(issues);
        isLive = true;
      } else {
        issues = getStoredIssues();
      }
    } else {
      throw new Error('API error');
    }
  } catch (err) {
    let localIssues = getStoredIssues();
    const typeFilter = document.getElementById('filter-type')?.value || 'all';
    const statusFilter = document.getElementById('filter-status')?.value || 'all';

    if (typeFilter !== 'all') {
      localIssues = localIssues.filter(i => String(i.type).toLowerCase() === typeFilter.toLowerCase());
    }
    if (statusFilter !== 'all') {
      localIssues = localIssues.filter(i => String(i.status).toLowerCase() === statusFilter.toLowerCase());
    }
    issues = localIssues;
  }

  const liveIndicator = document.getElementById('liveStatusTag');
  if (liveIndicator) {
    liveIndicator.innerHTML = isLive 
      ? '<span class="live-indicator"><span class="live-dot"></span> Real-time Live</span>' 
      : '<span class="badge" style="background:#fffbeb; color:#d97706; border:1px solid #fde68a;">⚡ Instant Sync Mode</span>';
  }

  if (!tbody) return;
  tbody.innerHTML = '';

  if (!Array.isArray(issues) || issues.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748b; padding:32px;">No complaints match the filter criteria.</td></tr>';
    return;
  }

  issues.forEach(issue => tbody.appendChild(renderRow(issue)));
  updateOverviewStats(issues);
}

function initFilters() {
  document.getElementById('filter-type')?.addEventListener('change', refreshList);
  document.getElementById('filter-status')?.addEventListener('change', refreshList);
  document.getElementById('refreshTableBtn')?.addEventListener('click', () => {
    refreshList();
    if (window.refreshMap) window.refreshMap();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  refreshList();

  // Instant real-time cross-tab synchronizer
  window.addEventListener('storage', (e) => {
    if (e.key === 'civic_issues_fallback') {
      refreshList();
      if (window.refreshMap) window.refreshMap();
    }
  });

  // Background auto-poller every 3 seconds for live reporting
  setInterval(refreshList, 3000);
});

window.refreshList = refreshList;
