import { registerRouteComponent } from '@vendure/admin-ui/core';
import { PageListComponent } from './components/list-pages/page-list.component';
import { PageEditComponent } from './components/edit-pages/page-edit.component';
import { PageCreateComponent } from './components/create-pages/page-create.component';

export default [
  registerRouteComponent({
    path: '',
    component: PageListComponent,
    title: 'Pages',
    breadcrumb: 'Pages',
  }),
  registerRouteComponent({
    path: 'create',
    component: PageCreateComponent,
    title: 'Create Page',
    breadcrumb: [
      {
        label: 'Pages',
        link: ['/extensions', 'pages'],
      },
      {
        label: `Create Page`,
        link: ['/extensions', 'pages', 'create'],
      },
    ],
  }),
  registerRouteComponent({
    path: ':id',
    component: PageEditComponent,
    title: 'Edit Page',
    breadcrumb: [
      {
        label: 'Pages',
        link: ['/extensions', 'pages'],
      },
      {
        label: `Edit Page`,
        link: ['/extensions', 'pages', ':id'],
      },
    ],
  }),
];
