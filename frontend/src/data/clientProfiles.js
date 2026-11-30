// TEMPORARY MOCK DATA, for building the UI only.
// When the backend is ready, delete this file and the mock parts of
// services/clientService.js (marked MOCK).
// All text below is sample text, not the real package contents.

const SERVICES = [
  "Bride's Whilst Getting Ready at the Hotel",
  "Groom's Whilst Getting Ready at the Hotel",
  'Main Photo Session at a Preferred Location',
  'Wedding Ceremony & Reception 10 Hours Coverage',
]

export const PACKAGES = {
  Basic: {
    photography: {
      services: SERVICES,
      included: [
        'One 10 x 20 Fine Art Album 20 Spreads',
        'One 16 x 24 Framed Portrait',
        'One 16 x 24 Framed Portrait',
        '150 Edited Images on a Pen Drive',
        'All Unedited Images on Digital Media',
      ],
    },
    videography: {
      services: SERVICES,
      included: ['3 Camera', '5 Min Highlight Video', 'Full Edited HD Video', 'Output On a Pen Drive'],
    },
  },
  Standard: {
    photography: {
      services: SERVICES,
      included: [
        'One 12 x 30 Fine Art Album 30 Spreads',
        'Two 16 x 24 Framed Portraits',
        '300 Edited Images on a Pen Drive',
        'All Unedited Images on Digital Media',
      ],
    },
    videography: {
      services: SERVICES,
      included: ['4 Cameras', '8 Min Highlight Video', 'Full Edited HD Video', 'Drone Coverage', 'Output On a Pen Drive'],
    },
  },
  Luxury: {
    photography: {
      services: SERVICES,
      included: [
        'Two 12 x 30 Fine Art Albums 40 Spreads',
        'Three 20 x 30 Framed Portraits',
        '500 Edited Images on a Pen Drive',
        'All Unedited Images on Digital Media',
      ],
    },
    videography: {
      services: SERVICES,
      included: ['5 Cameras', '12 Min Highlight Video', 'Full Edited 4K Video', 'Drone Coverage', 'Same Day Teaser', 'Output On a Pen Drive'],
    },
  },
}

const CHECKLISTS = {
  album: [
    { id: 'a1', label: 'Album Design' },
    { id: 'a2', label: 'Layout in Client Review' },
    { id: 'a3', label: 'Layout in Changes' },
    { id: 'a4', label: 'Pending from Client Side' },
    { id: 'a5', label: 'Album Confirmed' },
  ],
  enlargement: [
    { id: 'e1', label: 'Enlargement Pending (Client Side)' },
    { id: 'e2', label: 'Enlargement in Printing Process' },
    { id: 'e3', label: 'Frame Pending' },
  ],
  doneAndDusted: [
    { id: 'd1', label: 'Edited Images' },
    { id: 'd2', label: 'Video' },
    { id: 'd3', label: 'Album' },
    { id: 'd4', label: 'Enlargement' },
  ],
}

const t = (done, total, started = 0) => ({ done, total, started })

const BOTH = ['photography', 'videography']

const MOCK_DETAILS = {
  '001': { projectId: 'P001', eventType: 'Wedding', eventDate: '2026-06-15', location: 'Australia', team: "Shakeel's Team", status: 'In Progress', services: BOTH, address: 'Havelock Residence, Colombo 00500, Sri Lanka',
    stageTasks: { filtering: t(2, 2), selecting: t(2, 2), editing: t(0, 1, 1), retouching: t(0, 5), video: t(0, 1, 1) },
    ticks: { album: ['a1', 'a2', 'a3'], enlargement: ['e1', 'e2'], doneAndDusted: ['d1'] } },
  '002': { projectId: 'P002', eventType: 'Wedding', eventDate: '2026-07-04', location: 'Colombo', team: "Nuwan's Team", status: 'In Progress', services: BOTH, address: 'No. 24, Galle Road, Colombo 03',
    stageTasks: { filtering: t(2, 2), selecting: t(0, 2, 1), editing: t(0, 0), retouching: t(0, 0), video: t(0, 0) },
    ticks: { album: [], enlargement: [], doneAndDusted: [] } },
  '003': { projectId: 'P003', eventType: 'Wedding', eventDate: '2026-05-23', location: 'Kandy', team: "Shakeel's Team", status: 'In Progress', services: ['photography'], address: 'No. 8, Temple Road, Kandy',
    stageTasks: { filtering: t(2, 2), selecting: t(2, 2), editing: t(3, 3), retouching: t(2, 5, 1), video: t(0, 0) },
    ticks: { album: ['a1'], enlargement: [], doneAndDusted: [] } },
  '004': { projectId: 'P004', eventType: 'Wedding', eventDate: '2026-04-18', location: 'Galle', team: "Nuwan's Team", status: 'Completed', services: BOTH, address: 'No. 5, Fort Road, Galle',
    stageTasks: { filtering: t(2, 2), selecting: t(2, 2), editing: t(3, 3), retouching: t(5, 5), video: t(2, 2) },
    ticks: { album: ['a1', 'a2', 'a3', 'a4', 'a5'], enlargement: ['e1', 'e2', 'e3'], doneAndDusted: ['d1', 'd2', 'd3', 'd4'] } },
  '005': { projectId: 'P005', eventType: 'Wedding', eventDate: '2026-03-30', location: 'Negombo', team: "Shakeel's Team", status: 'In Progress', services: BOTH, address: 'No. 17, Beach Road, Negombo',
    stageTasks: { filtering: t(2, 2), selecting: t(2, 2), editing: t(3, 3), retouching: t(5, 5), video: t(1, 2, 1) },
    ticks: { album: ['a1', 'a2', 'a3', 'a4'], enlargement: ['e1'], doneAndDusted: [] } },
  '006': { projectId: 'P006', eventType: 'Preshoot', eventDate: '2026-08-10', location: 'Colombo', team: "Nuwan's Team", status: 'Not Started', services: ['videography'], address: 'No. 3, Park Street, Colombo 02',
    stageTasks: { filtering: t(0, 0), selecting: t(0, 0), editing: t(0, 0), retouching: t(0, 0), video: t(0, 2) },
    ticks: { album: [], enlargement: [], doneAndDusted: [] } },
  '007': { projectId: 'P007', eventType: 'Wedding', eventDate: '2026-09-12', location: 'Sydney', team: "Shakeel's Team", status: 'In Progress', services: BOTH, address: '12 Harbour Street, Sydney NSW',
    stageTasks: { filtering: t(2, 2), selecting: t(0, 2, 1), editing: t(0, 0), retouching: t(0, 0), video: t(0, 0) },
    ticks: { album: [], enlargement: [], doneAndDusted: [] } },
}

export function buildMockProfile(client) {
  const d = MOCK_DETAILS[client.id]
  if (!d) return null

  const pick = (kind) => {
    if (!d.services.includes(kind)) return null
    const name = client[kind].replace(' Package', '')
    return { name, ...PACKAGES[name][kind] }
  }
  const ticked = (key) =>
    CHECKLISTS[key].map((item) => ({ ...item, done: d.ticks[key].includes(item.id) }))

  return {
    id: client.id,
    clientName: client.name,
    photo: client.photo,
    projectId: d.projectId,
    eventType: d.eventType,
    eventDate: d.eventDate,
    location: d.location,
    team: d.team,
    services: d.services,
    projectStatus: d.status,
    phone: client.phone,
    email: client.email,
    address: d.address,
    package: { photography: pick('photography'), videography: pick('videography') },
    stageTasks: d.stageTasks,
    checklists: {
      album: ticked('album'),
      enlargement: ticked('enlargement'),
      doneAndDusted: ticked('doneAndDusted'),
    },
  }
}