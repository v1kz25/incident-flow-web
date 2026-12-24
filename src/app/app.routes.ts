import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';
import { TeamList } from './features/directory/team-list';
import { UserList } from './features/directory/user-list';
import { IncidentCreate } from './features/incidents/incident-create';
import { IncidentDetail } from './features/incidents/incident-detail';
import { IncidentList } from './features/incidents/incident-list';
import { Login } from './features/login/login';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'incidents', component: IncidentList, canActivate: [authGuard] },
  { path: 'incidents/new', component: IncidentCreate, canActivate: [authGuard] },
  { path: 'incidents/:id', component: IncidentDetail, canActivate: [authGuard] },
  { path: 'teams', component: TeamList, canActivate: [authGuard] },
  { path: 'users', component: UserList, canActivate: [authGuard, roleGuard('AGENT', 'ADMIN')] },
  { path: '', pathMatch: 'full', redirectTo: 'incidents' },
  { path: '**', redirectTo: 'incidents' },
];
