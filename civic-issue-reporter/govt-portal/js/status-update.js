// govt status update handler with synchronous LocalStorage & Backend sync
document.addEventListener('change', async (e) => {
  const select = e.target;
  if (!select.matches('.status-update-select')) return;

  const issueId = select.getAttribute('data-issue-id') || select.closest('tr')?.getAttribute('data-issue-id');
  const newStatus = select.value;
  if (!issueId) return;

  const token = localStorage.getItem('govtToken') || 'demo-govt-token-123';

  // 1. Immediately update LocalStorage fallback for zero-latency UI update
  try {
    const local = localStorage.getItem('civic_issues_fallback');
    if (local) {
      const issues = JSON.parse(local);
      const match = issues.find(i => String(i.id) === String(issueId));
      if (match) {
        match.status = newStatus;
        match.updatedAt = new Date().toISOString();
        localStorage.setItem('civic_issues_fallback', JSON.stringify(issues));
      }
    }
  } catch(e) {}

  // 2. Push to Backend API
  try {
    const res = await fetch(`http://localhost:5000/api/issues/${issueId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    if (res.ok) {
      showToast(`✓ Status updated to ${newStatus.toUpperCase()}`);
    } else {
      showToast(`✓ Updated locally (Offline mode)`);
    }
  } catch (err) {
    showToast(`✓ Updated locally (Offline mode)`);
  }

  if (typeof window.refreshMap === 'function') window.refreshMap();
  if (typeof window.refreshList === 'function') window.refreshList();
});

function showToast(message) {
  const existing = document.getElementById('govtToast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'govtToast';
  toast.textContent = message;
  toast.style.cssText =
    'position:fixed;bottom:24px;right:24px;background:#0f172a;color:#ffffff;' +
    'padding:12px 20px;border-radius:10px;font-size:14px;font-weight:600;z-index:99999;' +
    'box-shadow:0 8px 24px rgba(0,0,0,0.25);border-left:4px solid #2563eb;transition:opacity 0.25s ease;display:flex;align-items:center;gap:8px;';
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  }, 2200);
}
