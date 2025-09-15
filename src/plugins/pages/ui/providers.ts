import { addNavMenuSection } from '@vendure/admin-ui/core';
import { addNavMenuItem } from '@vendure/admin-ui/core';
import { Permission } from './generated/graphql';

export default [
  addNavMenuSection(
    {
      id: 'cms',
      label: 'CMS',
      items: [
        {
          id: 'pages',
          label: 'Pages',
          requiresPermission: Permission.ReadPages,
          routerLink: ['/extensions/pages'],
          icon: 'file',
        },
      ],
    },
    'settings'
  ),
];
