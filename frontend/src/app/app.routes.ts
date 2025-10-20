import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./features/product/product-list/product-list.component').then(m => m.ProductListComponent)
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'user/profile',
    loadComponent: () => import('./features/user/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'user/dashboard',
    loadComponent: () => import('./features/user/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'product/publish',
    loadComponent: () => import('./features/product/publish-product/publish-product.component').then(m => m.PublishProductComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
