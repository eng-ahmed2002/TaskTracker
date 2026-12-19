import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './Core/guards/auth-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'projects' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register)
  },
  {
    
  path: 'projects',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./features/projects/project-list/project-list').then(m => m.ProjectList)
 },
 {
  path: 'projects/:id',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./features/projects/project-detail/project-detail').then(m => m.ProjectDetail)
},
  { path: '**', redirectTo: 'projects' }
];