import { registerRouteComponent } from '@vendure/admin-ui/core';
import { SellerRegistrationListComponent } from './components/seller-registrations-list/seller-registration-list.component';
import { SellerRegistrationDetailComponent } from './components/seller-registrations-detail/seller-registration-detail.component';

export default [
    registerRouteComponent({
        path: '',
        component: SellerRegistrationListComponent,
        title: 'Seller Registrations',
        breadcrumb: 'Seller Registrations',
    }),
    registerRouteComponent({
        path: ':id',
        component: SellerRegistrationDetailComponent,
        title: 'Seller Registration Detail',
        breadcrumb: [
            {
                label: 'Seller Registrations',
                link: ['/extensions', 'seller-registrations'],
            },
            {
                label: 'Detail',
                link: ['/extensions', 'seller-registrations', ':id'],
            },
        ],
    }),
];
