const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const path = require('path');

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, { issues: [] });

const seedIssues = [
  {
    id: '1',
    type: 'pothole',
    description: 'Large pothole near main road causing traffic issues',
    lat: 28.6139,
    lng: 77.2090,
    photoUrl: '',
    aadhaarLast4: '1234',
    status: 'pending',
    createdAt: new Date('2024-01-15T09:00:00Z').toISOString(),
  },
  {
    id: '2',
    type: 'garbage',
    description: 'Overflowing garbage bin not collected for days',
    lat: 28.6304,
    lng: 77.2177,
    photoUrl: '',
    aadhaarLast4: '5678',
    status: 'in-progress',
    createdAt: new Date('2024-01-16T11:30:00Z').toISOString(),
  },
  {
    id: '3',
    type: 'streetlight',
    description: 'Streetlight not working, area is unsafe at night',
    lat: 28.5921,
    lng: 77.2290,
    photoUrl: '',
    aadhaarLast4: '9012',
    status: 'resolved',
    createdAt: new Date('2024-01-10T18:45:00Z').toISOString(),
  },
  {
    id: '4',
    type: 'pothole',
    description: 'Multiple potholes after recent rains',
    lat: 28.6448,
    lng: 77.1855,
    photoUrl: '',
    aadhaarLast4: '3456',
    status: 'pending',
    createdAt: new Date('2024-01-18T08:15:00Z').toISOString(),
  },
  {
    id: '5',
    type: 'garbage',
    description: 'Illegal dumping near residential area',
    lat: 28.6100,
    lng: 77.2300,
    photoUrl: '',
    aadhaarLast4: '7890',
    status: 'in-progress',
    createdAt: new Date('2024-01-17T14:20:00Z').toISOString(),
  },
];

async function getDb() {
  await db.read();

  if (!db.data) {
    db.data = { issues: [] };
  }

  if (db.data.issues.length === 0) {
    db.data.issues = seedIssues;
    await db.write();
  }

  return db;
}

module.exports = { getDb };
