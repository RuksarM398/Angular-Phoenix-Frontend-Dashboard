import { Routes } from '@angular/router';
import { LauncherComponent } from './launcher.component';
import { FbaEditSettingsComponent } from './fba-edit-settings/fba-edit-settings.component';

export const LauncherRoutes: Routes = [
  {
    path: '',
    component: LauncherComponent,
    data: {
      title: 'Launcher',
      urls: [{ title: 'Dashboard', url: '/dashboards' }, { title: 'Launcher' }]
    }
  },
  {
    path: 'edit/:id',
    component: FbaEditSettingsComponent,
    data: {
      title: 'Edit FBA Settings',
      urls: [
        { title: 'Dashboard', url: '/dashboards' },
        { title: 'Launcher', url: '/launcher' },
        { title: 'Edit FBA Settings' }
      ]
    }
  }
]; 