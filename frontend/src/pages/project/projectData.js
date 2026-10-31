// Demo data only. Replace with API responses when your team connects the backend.
export const initialProjects = [
  {
    id: 'P001',
    clientId: 'C001',
    name: 'Inami & Dimuth',
    event: 'Wedding',
    date: '2026-06-15',
    location: 'Colombo',
    progress: 70,
    status: 'In Progress',
    services: ['Photography', 'Videography'],
    package: 'Basic Package',
    team: ['Nethmi Silva', 'Anjaya Kumar', 'Kasun Perera'],
    email: 'dimuth@gmail.com',
    phone: 'xxx xxx xxxx',
    notes: [
      {
        author: 'Kasun Perera',
        date: '10 Sep 2025',
        content: 'Photo Editing is 70% completed.',
      },
    ],
  },
  {
    id: 'P002',
    clientId: 'C002',
    name: 'Sathya & Sandeep',
    event: 'Preshoot',
    date: '2026-04-21',
    location: 'Australia',
    progress: 50,
    status: 'Editing',
    services: ['Photography', 'Videography'],
    package: 'Luxury Package',
    team: ['Nethmi Silva', 'Kasun Perera'],
    email: 'sathdevinya@gmail.com',
    phone: '+61 7700 900077',
    notes: [],
  },
  {
    id: 'P003',
    clientId: 'C003',
    name: 'Sabina & Zakaria',
    event: '2nd Shoot',
    date: '2026-04-21',
    location: 'Arcade - Colombo',
    progress: 100,
    status: 'Completed',
    services: ['Photography', 'Videography'],
    package: 'Standard Package',
    team: ['Anjaya Kumar', 'Kasun Perera'],
    email: 'sabinayt@gmail.com',
    phone: '076 324 8890',
    notes: [],
  },
  {
    id: 'P004',
    clientId: 'C004',
    name: 'Viruni & Helitha',
    event: 'Homecoming',
    date: '2026-04-21',
    location: 'Australia',
    progress: 90,
    status: 'Printing',
    services: ['Photography'],
    package: 'Standard Package',
    team: ['Nethmi Silva', 'Anjaya Kumar'],
    email: 'viruniofficial@gmail.com',
    phone: '078 654 7869',
    notes: [],
  },
  {
    id: 'P005',
    clientId: 'C005',
    name: 'Madura & Kristian',
    event: 'Preshoot',
    date: '2026-04-21',
    location: 'Australia',
    progress: 50,
    status: 'In Progress',
    services: ['Photography', 'Videography'],
    package: 'Standard Package',
    team: ['Kasun Perera', 'Anjaya Kumar'],
    email: 'maduradfons@gmail.com',
    phone: '+61 6758 8977',
    notes: [],
  },
];

export const initialClients = initialProjects.map(({ clientId, name, email, phone, package: pkg }) => ({
  id: clientId,
  name,
  email,
  phone,
  package: pkg,
}));

export const statuses = ['In Progress', 'Editing', 'Printing', 'Completed', 'Pending'];

export const workflow = [
  'Photo Selection',
  'Album Design',
  'Video Trailer Creating',
  'Retouch',
  'Client Review Feedback',
  'Full Video Creating',
  'Layout Finalizing',
  'Enlargement Status',
  'Ready for Print',
  'Ready For Delivery',
  'Completed',
];

export function fmtDate(value) {
  if (!value) return '—';

  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
