import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

export const PagesRoutes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: {
      title: 'Home Page',
      // urls: [
      //   { title: 'Home', url: '/home' },
      //   { title: 'Home' },
      // ],
    },
  },
];