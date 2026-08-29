const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, { issues: [] });

const seedIssues = [
  {
    id: '1',
    type: 'pothole',
    title: 'Severe Road Crater on Ring Road',
    description: 'Deep road crater near Moolchand Underpass causing acute traffic bottleneck and two-wheeler skids.',
    lat: 28.5684,
    lng: 77.2341,
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '1234',
    status: 'pending',
    urgency: 'high',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '2',
    type: 'garbage',
    title: 'Overflowing Community Waste Dump',
    description: 'Solid waste container overflowing for 4 days near Block C Market, attracting stray animals and blocking footpath.',
    lat: 28.6304,
    lng: 77.2177,
    photoUrl: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '5678',
    status: 'in-progress',
    urgency: 'high',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: '3',
    type: 'streetlight',
    title: 'Dark Highway Corridor — 6 Non-functional Lights',
    description: 'Multiple streetlights dead along outer ring road service lane, making pedestrian transit hazardous at night.',
    lat: 28.5921,
    lng: 77.2290,
    photoUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '9012',
    status: 'resolved',
    urgency: 'medium',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '4',
    type: 'water',
    title: 'Main Pipeline Burst & Clean Water Leak',
    description: 'Underground water supply pipeline rupture flooding Sector 4 junction with heavy clean drinking water wastage.',
    lat: 28.6139,
    lng: 77.2090,
    photoUrl: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '3456',
    status: 'pending',
    urgency: 'critical',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: '5',
    type: 'drainage',
    title: 'Open & Uncovered Sewage Manhole',
    description: 'Deep storm-drain cover missing right outside primary school gate. Extremely dangerous accident risk.',
    lat: 28.6448,
    lng: 77.1855,
    photoUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '7890',
    status: 'in-progress',
    urgency: 'critical',
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  },
  {
    id: '6',
    type: 'traffic_hazard',
    title: 'Fallen Tree Branch Obstructing Lane',
    description: 'Heavy storm damage knocked down large eucalyptus branch across two lanes near Metro Station Pillar 42.',
    lat: 28.6100,
    lng: 77.2300,
    photoUrl: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80',
    aadhaarLast4: '4321',
    status: 'resolved',
    urgency: 'medium',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  }
];

async function getDb() {
  await db.read();

  if (!db.data) {
    db.data = { issues: [] };
  }

  if (!db.data.issues || db.data.issues.length === 0) {
    db.data.issues = seedIssues;
    await db.write();
  }

  return db;
}

module.exports = { getDb };
