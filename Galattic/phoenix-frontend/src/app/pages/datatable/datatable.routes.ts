import { Routes } from '@angular/router';
import { PerformancesComponent } from './performances/performances.component';
import { ImagesMenuComponent } from './images-menu/images-menu.component';

export const DatatablesRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'performances',
        component: PerformancesComponent,
        data: {
          title: 'Daily Performances',
          urls: [
            { title: 'performances', url: '/datatable/performances' },
            { title: 'Daily Performances'}
          ],
        },
      },
      {
        path: 'images',
        component: ImagesMenuComponent,
        data: {
          title: 'User Images',
          urls: [
            { title: 'images', url: '/datatable/images' },
            { title: 'Images'}
          ],
        },
      },
    ],
  },
];
