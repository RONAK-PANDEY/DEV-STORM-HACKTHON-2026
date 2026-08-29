// govt dashboard map module with live polling & fallback
const MAP_API_URL = 'http://localhost:5000/api/issues';
const DELHI_CENTER = [28.6139, 77.2090];

const STATUS_COLORS = {
  pending: '#ef4444',
  'in-progress': '#f59e0b',
  resolved: '#10b981'
};

const TYPE_ICONS = {
  pothole: '🕳️',
  garbage: '🗑️',
  streetlight: '💡',
  other: '⚠️'
};

let govtMap = null;
let govtMarkersLayer = null;

function createGovtPin(status) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const html = `
    <div style="
      background:${color};
      width:24px;
      height:24px;
      border-radius:50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid #ffffff;
      box-shadow: 0 3px 8px rgba(0,0,0,0.35);
    "></div>
  `;
  return L.divIcon({
    className: 'govt-pin',
    html: html,
    iconSize: [26, 26],
    iconAnchor: [13, 24],
    popupAnchor: [0, -24]
  });
}

function initGovtMap() {
  if (govtMap) return govtMap;
  const mapEl = document.getElementById('map');
  if (!mapEl) return null;

  govtMap = L.map('map', { zoomControl: true }).setView(DELHI_CENTER, 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(govtMap);

  govtMarkersLayer = L.layerGroup().addTo(govtMap);
  return govtMap;
}

async function refreshMap() {
  initGovtMap();
  if (!govtMarkersLayer) return;

  let issues = [];
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(MAP_API_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      issues = await res.json();
    } else {
      throw new Error('API failed');
    }
  } catch (err) {
    const local = localStorage.getItem('civic_issues_fallback');
    if (local) {
      try { issues = JSON.parse(local); } catch(e) {}
    }
  }

  govtMarkersLayer.clearLayers();

  issues.forEach(issue => {
    const lat = parseFloat(issue.lat);
    const lng = parseFloat(issue.lng);
    if (isNaN(lat) || isNaN(lng)) return;

    const normStatus = (issue.status || 'pending').toLowerCase();
    const marker = L.marker([lat, lng], { icon: createGovtPin(normStatus) });

    const icon = TYPE_ICONS[String(issue.type).toLowerCase()] || '⚠️';
    const photoHtml = issue.photoUrl || (issue.photo ? `http://localhost:5000/uploads/${issue.photo}` : '');
    const imgTag = photoHtml ? `<br><img src="${photoHtml}" style="width:100%; max-height:120px; object-fit:cover; border-radius:6px; margin-top:8px;" onerror="this.style.display='none'" />` : '';

    marker.bindPopup(`
      <div style="font-family:sans-serif; font-size:0.9rem; max-width:210px;">
        <strong style="color:#0f172a; font-size:0.95rem;">${icon} ${String(issue.type).toUpperCase()}</strong><br>
        <span style="font-size:0.75rem; color:#64748b;">Aadhaar (Demo): XXXX-${issue.aadhaarLast4 || 'DEMO'}</span>
        <p style="margin:8px 0; color:#334155;">${issue.description || 'No description'}</p>
        <span class="badge badge-${normStatus}">${normStatus}</span>
        ${imgTag}
      </div>
    `);
    govtMarkersLayer.addLayer(marker);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  refreshMap();
  setInterval(refreshMap, 4000);
});

window.refreshMap = refreshMap;
