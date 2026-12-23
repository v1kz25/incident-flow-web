import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { IncidentCreate } from './features/incidents/incident-create';
import { IncidentDetail } from './features/incidents/incident-detail';
import { IncidentList } from './features/incidents/incident-list';
import { Login } from './features/login/login';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'incidents', component: IncidentList, canActivate: [authGuard] },
  { path: 'incidents/new', component: IncidentCreate, canActivate: [authGuard] },
  { path: 'incidents/:id', component: IncidentDetail, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'incidents' },
  { path: '**', redirectTo: 'incidents' },
];
