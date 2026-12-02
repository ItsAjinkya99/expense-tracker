import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { loginGuard } from './core/guards/login-gaurd';

export const routes: Routes = [
    {
        path: '',
        pathMatch: "full",
        redirectTo: 'login'
    },
    {
        path: 'login',
        loadComponent: () => import('./features/users/components/login').then(c => c.Login),
        canActivate: [loginGuard]
    },
    {
        path: 'signup',
        loadComponent: () => import('./features/users/components/signup').then(c => c.Signup)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(c => c.Dashboard),
        canActivate: [authGuard]
    },
    {
        path: 'expenses',
        loadComponent: () => import('./features/expenses/components/expense').then(c => c.Expense),
        canActivate: [authGuard]
    },
    {
        path: 'profile',
        loadComponent: () => import('./features/users/components/user').then(c => c.User),
        canActivate: [authGuard]

    },
    {
        path: 'income',
        loadComponent: () => import('./features/incomes/components/income').then(c => c.Income),
        canActivate: [authGuard]

    },
    {
        path: 'budgets',
        loadComponent: () => import('./features/budgets/components/budget').then(c => c.Budget),
        canActivate: [authGuard]
    },
    {
        path: 'categories',
        loadComponent: () => import('./features/categories/components/category').then(c => c.Category),
        canActivate: [authGuard]
    },
    {
        path:'**',
        redirectTo: 'login'
    }
];
