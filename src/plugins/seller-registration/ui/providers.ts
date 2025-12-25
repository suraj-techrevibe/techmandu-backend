import { addNavMenuSection } from '@vendure/admin-ui/core';
import { addNavMenuItem } from '@vendure/admin-ui/core';

export default [
    addNavMenuSection(
        {
            id: 'seller-registrations',
            label: 'Seller Registrations',
            requiresPermission:"SuperAdmin",
            items: [
                {
                    id: 'list-all-sellers',
                    label: 'Seller Registrations',
                    routerLink: ['/extensions/seller-registrations'],
                    icon: 'users',
                },
                {
                    id: 'list-verified-sellers',
                    label: 'Verified Sellers',
                    routerLink: ['/extensions/seller-registrations/verified-seller'],
                    icon: 'check-circle',
                },
            ],
        },
        'settings',
    ),
];
