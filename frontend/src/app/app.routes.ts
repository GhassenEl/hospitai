import { Routes } from '@angular/router';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';
import { PatientsPage } from './pages/patients.page';
import { DevicesPage } from './pages/devices.page';
import { AiPage } from './pages/ai.page';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: '', canActivate: [authGuard], component: DashboardPage },
  { path: 'patients', canActivate: [authGuard], component: PatientsPage },
  { path: 'devices', canActivate: [authGuard], component: DevicesPage },
  { path: 'ai', canActivate: [authGuard], component: AiPage },
  { path: '**', redirectTo: '' },
];
