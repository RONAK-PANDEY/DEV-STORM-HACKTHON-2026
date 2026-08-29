const API_URL = 'http://localhost:5000/api/issues';
const DEFAULT_CENTER = [28.6139, 77.2090];
const DEFAULT_ZOOM = 12;

const STATUS_COLORS = {
  pending: '#ef4444',
  'in-progress': '#f59e0b',
  resolved: '#10b981'
};

const TYPE_ICONS = {
  pothole: '🕳️ Road Damage / Pothole',
  garbage: '🗑️ Solid Waste Dump',
  water: '💧 Water Pipeline Rupture',
  drainage: '🌊 Open Sewage Manhole',
  streetlight: '💡 Streetlight Outage',
  traffic_hazard: '⚠️ Road Obstruction',
  other: '🚨 Public Hazard'
};

function normalizeStatus(status) {
  if (!status) return 'pending';
  const s = String(status).toLowerCase().trim().replace(/_/g, '-');
  if (s === 'in progress' || s === 'inprogress') return 'in-progress';
  if (STATUS_COLORS[s]) return s;
  return 'pending';
}

function createPinIcon(status) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const html = `
    <div style="
      background:${color};
      width:26px;
      height:26px;
      border-radius:50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid #ffffff;
      box-shadow: 0 4px 10px rgba(0,0,0,0.38);
    "></div>
  `;
  return L.divIcon({
    className: 'civicfix-pin',
    html: html,
    iconSize: [28, 28],
    iconAnchor: [14, 26],
    popupAnchor: [0, -26]
  });
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildPopupContent(issue) {
  const status = normalizeStatus(issue.status);
  const statusLabel = status.replace('-', ' ');
  const rawType = String(issue.type || 'other').toLowerCase();
  const iconAndName = TYPE_ICONS[rawType] || `⚠️ ${String(issue.type).toUpperCase()}`;
  const description = issue.description || 'No description provided.';
  const photoUrl = issue.photoUrl || (issue.photo ? `http://localhost:5000/uploads/${issue.photo}` : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80');

  let html = `<div class="popup-content" style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.9rem;">`;
  if (issue.title) {
    html += `<div style="font-size:0.75rem; color:#64748b; font-weight:700; text-transform:uppercase;">📍 ${escapeHtml(issue.title)}</div>`;
  }
  html += `<strong style="font-size:1rem; color:#0f172a; display:block; margin-top:2px;">${escapeHtml(iconAndName)}</strong>`;
  
  if (photoUrl) {
    html += `<img src="${escapeHtml(photoUrl)}" alt="Issue proof" style="width:100%; max-height:140px; object-fit:cover; border-radius:8px; margin:8px 0;" />`;
  }

  html += `<p style="margin:6px 0; color:#334155; font-size:0.88rem; line-height:1.4;">${escapeHtml(description)}</p>`;

  const badgeClass = status === 'in-progress' ? 'badge-progress' : (status === 'resolved' ? 'badge-resolved' : 'badge-pending');
  html += `<div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center;">
    <span class="badge ${badgeClass}">${escapeHtml(statusLabel)}</span>
    <span style="font-size:0.75rem; color:#64748b;">🛡️ Verified Citizen</span>
  </div>`;
  html += `</div>`;

  return html;
}

let map = null;
let markersLayer = null;

function setStatusMessage(message, isConnected = true) {
  const el = document.getElementById('map-status');
  if (el) {
    el.innerHTML = isConnected 
      ? `<span class="live-indicator"><span class="live-dot"></span> ${message}</span>`
      : `<span style="color:#64748b;">${message}</span>`;
  }
}

async function fetchAndDrawMarkers() {
  let issues = [];
  let isApiOnline = false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(API_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      issues = await res.json();
      if (Array.isArray(issues) && issues.length > 0) {
        localStorage.setItem('civic_issues_fallback', JSON.stringify(issues));
        isApiOnline = true;
      }
    }
  } catch (err) {}

  if (issues.length === 0) {
    const local = localStorage.getItem('civic_issues_fallback');
    if (local) {
      try { issues = JSON.parse(local); } catch(e) {}
    }
  }

  if (markersLayer) {
    markersLayer.clearLayers();
  }

  if (!Array.isArray(issues) || issues.length === 0) {
    setStatusMessage('No issues reported yet.', false);
    return;
  }

  const bounds = [];
  issues.forEach(issue => {
    const lat = parseFloat(issue.lat);
    const lng = parseFloat(issue.lng);
    if (isNaN(lat) || isNaN(lng)) return;

    const status = normalizeStatus(issue.status);
    const marker = L.marker([lat, lng], { icon: createPinIcon(status) });
    marker.bindPopup(buildPopupContent(issue));
    markersLayer.addLayer(marker);
    bounds.push([lat, lng]);
  });

  if (bounds.length > 0) {
    setStatusMessage(`Public Action Map &bull; ${bounds.length} Verified Incidents Active`, isApiOnline);
  }
}

function initMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl) return;

  map = L.map('map').setView(DEFAULT_CENTER, DEFAULT_ZOOM);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);

  fetchAndDrawMarkers();

  setInterval(fetchAndDrawMarkers, 3000);

  window.addEventListener('storage', (e) => {
    if (e.key === 'civic_issues_fallback') fetchAndDrawMarkers();
  });

  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', fetchAndDrawMarkers);
  }
}

document.addEventListener('DOMContentLoaded', initMap);
