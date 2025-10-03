import { Routes } from '@angular/router';

// dashboards
import { AppDashboard1Component } from './Phoenix/phoenix.component';
// import { AppDashboard2Component } from './dashboard2/dashboard2.component';
// import { AppDashboard3Component } from './dashboard3/dashboard3.component';
// import { AppDashboard4Component } from './dashboard4/dashboard4.component';
// import { AppDashboard5Component } from './dashboard5/dashboard5.component';
// import { AppDashboard6Component } from './dashboard6/dashboard6.component';

export const DashboardsRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'phoenix',
        component: AppDashboard1Component,
        data: {
          title:  'Phoenix Dashboard',
          urls: [
            { title: 'Home', url: '/home' },
            { title: 'Dashboard' },
          ],
        },
      },

    ],
  },
];
