import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@vendure/admin-ui/core';
import { BannerListComponent } from './banner-list.component';

@NgModule({
    imports: [
        SharedModule,
        BannerListComponent, 
        RouterModule.forChild([
            {
                path: '',
                pathMatch: 'full',
                component: BannerListComponent,
                data: { breadcrumb: 'Banners' },
            },
        ]),
    ],
   
})
export class BannerModule {}