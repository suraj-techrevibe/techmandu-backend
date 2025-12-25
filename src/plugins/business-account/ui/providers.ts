import { addNavMenuItem } from '@vendure/admin-ui/core';

export default [
    addNavMenuItem(
        {
            id: 'business-accounts',
            label: 'Business Accounts',
            routerLink: ['/extensions/business-accounts'],
            icon: 'building',
        },
        'customers',
    ),
];

