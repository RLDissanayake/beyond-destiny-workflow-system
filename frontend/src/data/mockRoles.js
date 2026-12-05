export const mockRoles = [
    {
        id: 'owner',
        name: 'Owner',
        icon: 'owner',

        summary:
            'Executive management and organizational oversight.',

        description:
            'Holds executive control across company operations, financial management and organizational oversight.',

        isSystemRole: true,

        permissions: {
            dashboard:    { view: true,  edit: true },
            clients:      { view: true,  edit: false },
            projects:     { view: true,  edit: true },
            tasks:        { view: true,  edit: true },
            staff:        { view: false, edit: false },
            feedback:     { view: false, edit: false },
            deliverables: { view: false, edit: false },
            users:        { view: false, edit: false },
            roles:        { view: false, edit: false },
            settings:     { view: false, edit: false },
            profile:      { view: true,  edit: true },
        },
    },

    {
        id: 'staff',
        name: 'Staff',
        icon: 'staff',

        summary:
            'Standard contributor access for daily task execution, submissions and operational time logging.',

        description:
            'Standard team member role capable of viewing assigned projects, submitting deliverables, updating task status and time tracking.',

        isSystemRole: true,

        permissions: {
            dashboard:    { view: true,  edit: true },
            clients:      { view: false, edit: false },
            projects:     { view: true,  edit: true },
            tasks:        { view: true,  edit: true },
            staff:        { view: false, edit: false },
            feedback:     { view: false, edit: false },
            deliverables: { view: false, edit: false },
            users:        { view: false, edit: false },
            roles:        { view: false, edit: false },
            settings:     { view: false, edit: false },
            profile:      { view: true,  edit: true },
        },
    },

    {
        id: 'manager',
        name: 'Manager',
        icon: 'manager',

        summary:
            'Operational management and full workflow access.',

        description:
            'Can manage clients, projects and tasks, assign work, review submissions and handle project operations.',

        isSystemRole: true,

        permissions: {
            dashboard:    { view: true,  edit: true },
            clients:      { view: true,  edit: true },
            projects:     { view: true,  edit: true },
            tasks:        { view: true,  edit: true },
            staff:        { view: true,  edit: true },
            feedback:     { view: true,  edit: true },
            deliverables: { view: true,  edit: true },
            users:        { view: false, edit: false },
            roles:        { view: false, edit: false },
            settings:     { view: false, edit: false },
            profile:      { view: true,  edit: true },
        },
    },

    {
        id: 'admin',
        name: 'System Administrator',
        icon: 'admin',

        summary:
            'System administration, access configuration and platform maintenance.',

        description:
            'Configures security policies, manages user accounts, monitors system integrations, role assignments and platform settings.',

        isSystemRole: true,

        permissions: {
            dashboard:    { view: true, edit: true },
            clients:      { view: true, edit: true },
            projects:     { view: true, edit: true },
            tasks:        { view: true, edit: true },
            staff:        { view: true, edit: true },
            feedback:     { view: true, edit: true },
            deliverables: { view: true, edit: true },
            users:        { view: true, edit: true },
            roles:        { view: true, edit: true },
            settings:     { view: true, edit: true },
            profile:      { view: true, edit: true },
        },
    },
]
