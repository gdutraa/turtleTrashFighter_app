import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage),
    canActivate: [guestGuard],
  },
  {
    path: 'saves',
    loadComponent: () => import('./pages/saves/saves.page').then((m) => m.SavesPage),
    canActivate: [authGuard],
  },
  {
    path: 'saves/:slotIndex',
    loadComponent: () => import('./pages/save-detail/save-detail.page').then((m) => m.SaveDetailPage),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'login' },
];
