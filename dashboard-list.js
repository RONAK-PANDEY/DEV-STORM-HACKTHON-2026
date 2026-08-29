const API_BASE = 'http://localhost:5000/api/issues';
const STATUS_OPTIONS = ['open', 'in-progress', 'resolved', 'closed'];

function el(id) {
  return document.getElementById(id);
}

function statusBadge(status) {
  return `<span class="badge badge-${status}">${status}</span>`;
}

function statusSelect(issue) {
  const opts = STATUS_OPTIONS.map(s =>
    `<option value="${s}"${s === issue.status ? ' selected' : ''}>${s}</option>`
  ).join('');
  return `<select class="status-select" data-id="${issue.id}">${opts}</select>`;
}

function renderRow(issue) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td><img class="thumb" src="${issue.photoUrl || ''}" alt="issue photo" width="60"></td>
    <td>${issue.type}</td>
    <td>${issue.description}</td>
    <td>${statusBadge(issue.status)}</td>
    <td>${statusSelect(issue)}</td>
  `;
  return tr;
}

function renderIssues(issues) {
  const tbody = el('issues-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  issues.forEach(issue => tbody.appendChild(renderRow(issue)));

  tbody.querySelectorAll('.status-select').forEach(select => {
    select.addEventListener('change', () => {
      // Hook point for updating status via API elsewhere; re-fetch to stay in sync.
      refreshList();
    });
  });
}

function buildQuery() {
  const type = el('filter-type')?.value || '';
  const status = el('filter-status')?.value || '';
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

async function refreshList() {
  try {
    const res = await fetch(`${API_BASE}${buildQuery()}`);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const issues = await res.json();
    renderIssues(issues);
  } catch (err) {
    console.error('Failed to load issues:', err);
  }
}

function initFilters() {
  el('filter-type')?.addEventListener('change', refreshList);
  el('filter-status')?.addEventListener('change', refreshList);
}

document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  refreshList();
});

window.refreshList = refreshList;
export { refreshList };
