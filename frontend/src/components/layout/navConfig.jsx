import {
  MdDashboard, MdPeople, MdFolderOpen, MdGroups, MdEventNote,
  MdTaskAlt, MdOutlineInventory2, MdCategory, MdAddBox, MdBarChart,
  MdPerson, MdSettings, MdLogout, MdAdminPanelSettings,
} from 'react-icons/md'


const ownerNav = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', path: '', icon: <MdDashboard />, title: 'Owner Dashboard', subtitle: 'Good morning, Owner!' },
    ],
  },
  {
    heading: 'Monitoring',
    items: [
      { label: 'Clients', path: 'clients', icon: <MdPeople />, title: 'Clients', subtitle: 'View all clients here' },
      { label: 'Project', path: 'projects', icon: <MdFolderOpen />, title: 'Projects', subtitle: 'View all projects here' },
    ],
  },
  {
    heading: 'Profile',
    items: [
      { label: 'Profile', path: 'profile', icon: <MdPerson />, title: 'Profile', subtitle: 'Your account details' },
      { label: 'Setting', path: 'settings', icon: <MdSettings />, title: 'Settings', subtitle: 'Manage your settings' },
    ],
  },
]


const managerNav = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', path: '', icon: <MdDashboard />, title: 'Dashboard', subtitle: 'Good Morning, Name' },
    ],
  },
  {
    heading: 'Management',
    items: [
      { label: 'Clients', path: 'clients', icon: <MdPeople />, title: 'Clients', subtitle: 'View all clients here' },
      { label: 'Project', path: 'projects', icon: <MdFolderOpen />, title: 'Projects', subtitle: 'View all projects here' },
      { label: 'Staff', path: 'staff', icon: <MdGroups />, title: 'Staff', subtitle: 'Manage your team here' },
      { label: 'Task Board', path: 'task-board', icon: <MdEventNote />, title: 'Task Board', subtitle: 'Track all tasks here' },
    ],
  },
  {
    heading: 'Workflow Setup',
    items: [
      { label: 'Task Type', path: 'task-type', icon: <MdEventNote />, title: 'Task Type', subtitle: 'Manage task types' },
      { label: 'Status', path: 'status', icon: <MdTaskAlt />, title: 'Status', subtitle: 'Manage statuses' },
      { label: 'Packages', path: 'packages', icon: <MdOutlineInventory2 />, title: 'Packages', subtitle: 'Manage packages' },
      { label: 'Categories', path: 'categories', icon: <MdCategory />, title: 'Categories', subtitle: 'Manage categories' },
      { label: 'Add-ons', path: 'add-ons', icon: <MdAddBox />, title: 'Add-ons', subtitle: 'Manage add-ons' },
    ],
  },
  {
    heading: 'Monitoring',
    items: [
      { label: 'Reports', path: 'reports', icon: <MdBarChart />, title: 'Reports', subtitle: 'View reports here' },
    ],
  },
  {
    heading: 'Profile',
    items: [
      { label: 'Profile', path: 'profile', icon: <MdPerson />, title: 'Profile', subtitle: 'Your account details' },
      { label: 'Setting', path: 'settings', icon: <MdSettings />, title: 'Settings', subtitle: 'Manage your settings' },
    ],
  },
]


const employeeNav = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', path: '', icon: <MdDashboard />, title: 'Dashboard', subtitle: 'Good Morning, Name' },
    ],
  },
  {
    heading: 'Work',
    items: [
      { label: 'Task', path: 'tasks', icon: <MdEventNote />, title: 'Tasks', subtitle: 'View your assigned tasks here' },
    ],
  },
  {
    heading: 'Profile',
    items: [
      { label: 'My Profile', path: 'profile', icon: <MdPerson />, title: 'My Profile', subtitle: 'Your account details' },
    ],
  },
]


const adminNav = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', path: '', icon: <MdDashboard />, title: 'Dashboard', subtitle: 'Good Morning, Name' },
    ],
  },
  {
    heading: 'Administration',
    items: [
      { label: 'Users', path: 'users', icon: <MdPerson />, title: 'Users', subtitle: 'Manage user accounts' },
      { label: 'Roles', path: 'roles', icon: <MdAdminPanelSettings />, title: 'Roles', subtitle: 'Manage user roles' },
    ],
  },
  {
    heading: 'System',
    items: [
      { label: 'Setting', path: 'settings', icon: <MdSettings />, title: 'Settings', subtitle: 'Manage system settings' },
    ],
  },
  {
    heading: 'Profile',
    items: [
      { label: 'Profile', path: 'profile', icon: <MdPerson />, title: 'Profile', subtitle: 'Your account details' },
    ],
  },
]


export const navByRole = {
  owner: { sections: ownerNav, separateLogout: true },
  manager: { sections: managerNav, separateLogout: false },
  employee: { sections: employeeNav, separateLogout: true },
  admin: { sections: adminNav, separateLogout: false },
}

export const logoutIcon = <MdLogout />