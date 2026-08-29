// dashboard-map.js
// Requires Leaflet (leaflet.js + leaflet.css) to be loaded on the page first.

const API_URL = 'http://localhost:5000/api/issues';
const DELHI_CENTER = [28.61, 77.20];

const STATUS_COLORS = {
  pending: 'red',
  'in-progress': 'orange',
  resolved: 'green'
};

let map = null;
let markers = [];

function initMap() {
  if (map) return map;
  map = L.map('map').setView(DELHI_CENTER, 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  return map;
}

function colorIcon(color) {
  return L.icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

function addIssueMarker(issue) {
  const color = STATUS_COLORS[issue.status] || 'blue';
  const marker = L.marker([issue.lat, issue.lng], { icon: colorIcon(color) });
  const photoHtml = issue.photo
    ? `<br><img src="${issue.photo}" alt="issue photo" style="max-width:150px;">`
    : '';
  marker.bindPopup(
    `<strong>${issue.type}</strong><br>${issue.description}${photoHtml}`
  );
  marker.addTo(map);
  markers.push(marker);
}

async function refreshMap() {
  initMap();
  try {
    const res = await fetch(API_URL);
    const issues = await res.json();
    clearMarkers();
    issues.forEach(addIssueMarker);
  } catch (err) {
    console.error('Failed to load issues:', err);
  }
}

document.addEventListener('DOMContentLoaded', refreshMap);

export { refreshMap };
