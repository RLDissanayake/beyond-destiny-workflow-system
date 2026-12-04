export const mockPackages = [
    {
        id: 1,
        categoryId: 1,
        eventType: 'Wedding',
        name: 'Basic',
        basePrice: 150000,
        description: 'Wedding photography package.',
        displayOrder: 1,
        isRecommended: true,
        isActive: true,

        items: [
            {
                id: 1,
                description: '3 Hours Coverage',
                displayOrder: 1,
            },
            {
                id: 2,
                description: '100 Edited Images on a Pen Drive',
                displayOrder: 2,
            },
            {
                id: 3,
                description: 'All High-Resolution Images on Digital Media',
                displayOrder: 3,
            },
        ],

        variants: [
            {
                id: 1,
                name: '2 Cameras',
                price: 25000,
                displayOrder: 1,
            },
        ],
    },

    {
        id: 2,
        categoryId: 2,
        eventType: 'Wedding',
        name: 'Standard',
        basePrice: 170000,
        description: 'Engagement photography package.',
        displayOrder: 2,
        isRecommended: false,
        isActive: true,

        items: [
            {
                id: 1,
                description: '4 Hours Coverage',
                displayOrder: 1,
            },
            {
                id: 2,
                description: '150 Edited Images',
                displayOrder: 2,
            },
        ],

        variants: [],
    },
]