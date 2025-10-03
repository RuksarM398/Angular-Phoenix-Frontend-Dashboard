import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { AuthGuard } from './auth.guard';
import { FBASettingsComponent } from './pages/launcher/fba-settings/fba-settings.component';

export const routes: Routes = [
  {
    path: '',
    component: FullComponent,
    children: [
      {
        path: '',
        redirectTo: '/authentication/login',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadChildren: () =>
        import('./pages/pages.routes').then((m) => m.PagesRoutes),
        canActivate: [AuthGuard], 
      },
      {
        path: 'dashboards',
        loadChildren: () =>
        import('./pages/dashboards/dashboards.routes').then(
          (m) => m.DashboardsRoutes
        ),
        canActivate: [AuthGuard], 
      },
      {
        path: 'datatable',
        loadChildren: () =>
          import('./pages/datatable/datatable.routes').then(
            (m) => m.DatatablesRoutes
          ),
          canActivate: [AuthGuard], 
      },
      {
        path: 'launcher',
        loadChildren: () =>
          import('./pages/launcher/launcher.routes').then(
            (m) => m.LauncherRoutes
          ),
          canActivate: [AuthGuard],
      },
      {
        path: 'launcher/fba-settings',
        component: FBASettingsComponent
      },
    ],
  },
  {
    path: '',
    component: BlankComponent,
    children: [
      {
        path: 'authentication',
        loadChildren: () =>
          import('./pages/authentication/authentication.routes').then(
            (m) => m.AuthenticationRoutes
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'authentication/error', 
  },
];