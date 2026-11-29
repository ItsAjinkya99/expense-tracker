import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: "full",
        redirectTo: 'login'
    },
    {
        path: 'login',
        loadComponent: () => import('./features/users/components/login').then(c => c.Login),
        canActivate: [() => import('./core/guards/login-gaurd').then(c => c.loginGuard)]
    },
    {
        path: 'signup',
        loadComponent: () => import('./features/users/components/signup').then(c => c.Signup)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(c => c.Dashboard),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]
    },
    {
        path: 'expenses',
        loadComponent: () => import('./features/expenses/components/expense').then(c => c.Expense),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]
    },
    {
        path: 'profile',
        loadComponent: () => import('./features/users/components/user').then(c => c.User),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]

    },
    {
        path: 'income',
        loadComponent: () => import('./features/incomes/components/income').then(c => c.Income),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]

    },
    {
        path: 'budgets',
        loadComponent: () => import('./features/budgets/components/budget').then(c => c.Budget),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]
    },
    {
        path: 'categories',
        loadComponent: () => import('./features/categories/components/category').then(c => c.Category),
        canActivate: [() => import('./core/guards/auth-guard').then(c => c.authGuard)]
    },
    {
        path:'**',
        redirectTo: 'login'
    }
];
