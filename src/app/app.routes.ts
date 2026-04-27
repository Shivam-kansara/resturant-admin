import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'menu',
    pathMatch: 'full'
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.LoginComponent)
  },

  {
    path: 'menu',
    loadComponent: () =>
      import('./pages/menu/menu').then(m => m.Menu),
    canActivate: [authGuard]
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart').then(m => m.CartComponent),
    canActivate: [authGuard]
  },

  {
    path: 'orders',
    loadComponent: () =>
      import('./pages/orders/orders').then(m => m.OrdersComponent),
    canActivate: [authGuard]
  },

  {
    path: 'users',
    loadComponent: () =>
      import('./pages/users/users').then(m => m.Users),
    canActivate: [adminGuard]
  },

  {
    path: 'reviews',
    loadComponent: () =>
      import('./pages/reviews/reviews').then(m => m.Reviews),
  },

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },

  // ✅ NEW CONTACT PAGE
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact').then(m => m.ContactComponent),
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: 'menu'
  }
];