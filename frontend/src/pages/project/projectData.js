/** Demo records for the four Beyond Destiny Project Management screens. */
const importedImages = import.meta.glob('./assets/*.{png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

function asset(name) {
  const entry = Object.entries(importedImages).find(([path]) =>
    new RegExp(`/${name}\\.(png|jpe?g|webp)$`, 'i').test(path)
  );
  return entry?.[1] || '';
}

export const photos = Object.fromEntries(
  ['P001', 'P002', 'P003', 'P004', 'P005'].map((name) => [name, asset(name)])
);

export const teamAvatars = ['team1', 'team2', 'team3'].map(asset);

export const initialProjects = [
  { id: 'P001', clientId: '001', name: 'Inami & Dimuth', event: 'Wedding', date: '15 June 2026', location: 'Colombo', progress: 70, status: 'In Progress', services: ['Photography', 'Videography'], package: 'Basic Package' },
  { id: 'P002', clientId: '002', name: 'Sathya & Sandeep', event: 'Preshoot', date: '21 April 2026', location: 'Australia', progress: 50, status: 'Editing', services: ['Photography', 'Videography'], package: 'Luxury Package' },
  { id: 'P003', clientId: '003', name: 'Sabina & Zakaria', event: '2nd Shoot', date: '21 April 2026', location: 'Arcade - Com', progress: 100, status: 'Completed', services: ['Photography', 'Videography'], package: 'Standard Package' },
  { id: 'P004', clientId: '004', name: 'Viruni & Helitha', event: 'Homecoming', date: '21 April 2026', location: 'Australia', progress: 90, status: 'Printing', services: ['Photography', 'Videography'], package: 'Standard Package' },
  { id: 'P005', clientId: '005', name: 'Madura & Kristian', event: 'Preshoot', date: '21 April 2026', location: 'Australia', progress: 50, status: 'In Progress', services: ['Photography', 'Videography'], package: 'Standard Package' },
].map((project) => ({ ...project, photo: photos[project.id] }));

export const initialClients = [
  { id: '001', name: 'Inami & Dimuth', phone: '+44 7700 900077', email: 'inami90@gmail.com', photography: 'Basic Package', videography: 'Standard Package' },
  { id: '002', name: 'Sathya & Sandeep', phone: '+61 7700 900077', email: 'sathdevinya@gmail.com', photography: 'Luxury Package', videography: 'Basic Package' },
  { id: '003', name: 'Sabina & Zakaria', phone: '076 324 8890', email: 'sabinayt@gmail.com', photography: 'Luxury Package', videography: 'Standard Package' },
  { id: '004', name: 'Viruni & Helitha', phone: '078 654 7869', email: 'viruniofficial@gmail.com', photography: 'Standard Package', videography: 'Standard Package' },
  { id: '005', name: 'Madura & Kristian', phone: '+61 6758 8977', email: 'maduradofons@gmail.com', photography: 'Standard Package', videography: 'Standard Package' },
];

export const statuses = ['In Progress', 'Editing', 'Completed', 'Printing'];

export const workflowSteps = [
  'Filtering', 'Photo Selection', 'Editing', 'Retouch', 'Album Design',
  'Video Trailer Creating', 'Client Review Feedback', 'Full Video Creating',
  'Layout Finalizing', 'Enlargement Status', 'Ready for Print',
  'Ready for Delivery', 'Completed',
];

export const teamMembers = [
  { name: 'Kasun Perera', role: 'Editor', avatar: teamAvatars[0] },
  { name: 'Nethmi Silva', role: 'Album Designer', avatar: teamAvatars[1] },
  { name: 'Anjaya Kumar', role: 'Retoucher', avatar: teamAvatars[2] },
];

export const initialNotes = [
  { author: 'Kasun Perera', time: '10 Sep 2025, 10:30 AM', message: 'Photo Editing is 70% completed.', avatar: teamAvatars[0] },
  { author: 'Nethmi Silva', time: '08 May 2025, 4:30 PM', message: 'All raw photos have been selected and moved to editing.', avatar: teamAvatars[1] },
  { author: 'Anjaya Kumar', time: '09 April 2025, 2:00 PM', message: 'Sanjana & Buddhi preshoot photos have been retouched.', avatar: teamAvatars[2] },
];

export const deliverables = [
  'Pre-wedding shoot', 'Main event coverage', 'Edited high-resolution photos',
  'Highlight videos', 'Full wedding videos', '12 × 12 Album',
  'USB Drive with all final files',
];
