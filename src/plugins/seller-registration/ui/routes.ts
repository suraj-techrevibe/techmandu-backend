import { registerRouteComponent } from '@vendure/admin-ui/core';
import { SellerRegistrationListComponent } from './components/seller-registrations-list/seller-registration-list.component';
import { SellerRegistrationDetailComponent } from './components/seller-registrations-detail/seller-registration-detail.component';
import { VerifiedSellerRegistrationListComponent } from './components/seller-registrations-verified-list/verified-seller-registration-list.component';

export default [
    // LIST (default)
    registerRouteComponent({
        path: '',
        component: SellerRegistrationListComponent,
        title: 'Seller Registrations',
        breadcrumb: 'Seller Registrations',
    }),

    // VERIFIED LIST (STATIC PATH MUST COME BEFORE :id)
    registerRouteComponent({
        path: 'verified-seller',
        component: VerifiedSellerRegistrationListComponent,
        title: 'Verified Seller Registrations',
        breadcrumb: 'Verified Seller Registrations',
    }),

    // DETAIL (DYNAMIC — ALWAYS LAST)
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
